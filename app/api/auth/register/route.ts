import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { publicUser, setSessionCookie } from '@/lib/auth'
import { isUniqueViolation, jsonError, readJson, serverError, str } from '@/lib/api'

export async function POST(req: Request) {
  try {
    const body = await readJson(req)
    const username = str(body?.username)
    const email = str(body?.email).toLowerCase()
    const password = typeof body?.password === 'string' ? body.password : ''
    const leagueNames = Array.isArray(body?.leagues)
      ? body.leagues.filter((l): l is string => typeof l === 'string')
      : []

    if (!username || !email || !password) {
      return jsonError('missing required fields', 400)
    }
    if (username.length < 2 || username.length > 30) {
      return jsonError('username must be 2 to 30 characters', 400)
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError('please enter a valid email', 400)
    }
    if (password.length < 8) {
      return jsonError('password must be at least 8 characters', 400)
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: email, mode: 'insensitive' } },
          { username: { equals: username, mode: 'insensitive' } },
        ],
      },
    })

    if (existing) {
      return jsonError('username or email already taken', 409)
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const leagues = leagueNames.length
      ? await prisma.league.findMany({ where: { name: { in: leagueNames } }, select: { id: true } })
      : []

    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        leagueMembers: { create: leagues.map(l => ({ leagueId: l.id })) },
      },
    })

    const res = NextResponse.json({ user: publicUser(user) }, { status: 201 })
    setSessionCookie(res, user)
    return res
  } catch (error) {
    if (isUniqueViolation(error)) return jsonError('username or email already taken', 409)
    return serverError(error)
  }
}
