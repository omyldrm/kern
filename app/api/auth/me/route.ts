import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'
import { clearSessionCookie, getCurrentUser, publicUser, setSessionCookie } from '@/lib/auth'
import { isOwnMediaUrl } from '@/lib/cloudinary'
import { isUniqueViolation, jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'
import type { MeDTO } from '@/types'

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const [memberships, championships] = await Promise.all([
      prisma.leagueMember.findMany({
        where: { userId: user.id },
        orderBy: { allTimePoints: 'desc' },
        select: { allTimePoints: true, league: { select: { name: true, slug: true } } },
      }),
      prisma.seasonChampion.findMany({
        where: { userId: user.id },
        orderBy: { season: { endsAt: 'desc' } },
        select: { season: { select: { name: true } }, league: { select: { name: true } } },
      }),
    ])

    const me: MeDTO = {
      ...publicUser(user),
      leagues: memberships.map(m => ({ ...m.league, points: m.allTimePoints })),
      championships: championships.map(c => ({ season: c.season.name, league: c.league.name })),
    }

    return NextResponse.json({ user: me })
  } catch (error) {
    return serverError(error)
  }
}

// Update profile and account details. Changing email or password needs the current password.
export async function PATCH(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    if (!body) return jsonError('invalid request', 400)

    const data: { username?: string; email?: string; bio?: string | null; avatarUrl?: string | null; passwordHash?: string } = {}

    if (body.username !== undefined) {
      const username = str(body.username)
      if (username.length < 2 || username.length > 30) return jsonError('username must be 2 to 30 characters', 400)
      if (username !== user.username) data.username = username
    }

    if (body.bio !== undefined) {
      const bio = str(body.bio)
      if (bio.length > 300) return jsonError('bio must be 300 characters or fewer', 400)
      data.bio = bio || null
    }

    if (body.avatarUrl !== undefined) {
      const avatarUrl = str(body.avatarUrl)
      if (avatarUrl && !isOwnMediaUrl(avatarUrl, 'avatar')) return jsonError('invalid photo', 400)
      data.avatarUrl = avatarUrl || null
    }

    const email = body.email !== undefined ? str(body.email).toLowerCase() : user.email
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''
    const emailChanged = email !== user.email

    if (emailChanged || newPassword) {
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
        return jsonError('enter your current password to change your email or password', 403)
      }
      if (emailChanged) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonError('please enter a valid email', 400)
        data.email = email
      }
      if (newPassword) {
        if (newPassword.length < 8) return jsonError('password must be at least 8 characters', 400)
        data.passwordHash = await bcrypt.hash(newPassword, 12)
      }
    }

    if (data.username || data.email) {
      const taken = await prisma.user.findFirst({
        where: {
          id: { not: user.id },
          OR: [
            ...(data.username ? [{ username: { equals: data.username, mode: 'insensitive' as const } }] : []),
            ...(data.email ? [{ email: { equals: data.email, mode: 'insensitive' as const } }] : []),
          ],
        },
      })
      if (taken) return jsonError('username or email already taken', 409)
    }

    const updated = await prisma.user.update({ where: { id: user.id }, data })

    const res = NextResponse.json({ user: publicUser(updated) })
    // A new password invalidates old sessions, so re-issue this one.
    if (data.passwordHash) setSessionCookie(res, updated)
    return res
  } catch (error) {
    if (isUniqueViolation(error)) return jsonError('username or email already taken', 409)
    return serverError(error)
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const password = typeof body?.password === 'string' ? body.password : ''
    if (!password || !(await bcrypt.compare(password, user.passwordHash))) {
      return jsonError('enter your current password to delete your account', 403)
    }

    await prisma.user.delete({ where: { id: user.id } })

    const res = NextResponse.json({ ok: true })
    clearSessionCookie(res)
    return res
  } catch (error) {
    return serverError(error)
  }
}
