import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { isUniqueViolation, jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'
import type { LeagueSummaryDTO } from '@/types'

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const leagues = await prisma.league.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: { select: { members: true, posts: true } },
        members: { where: { userId: user.id }, select: { id: true } },
      },
    })

    const result: LeagueSummaryDTO[] = leagues.map(l => ({
      id: l.id,
      name: l.name,
      slug: l.slug,
      description: l.description,
      _count: l._count,
      joined: l.members.length > 0,
    }))

    return NextResponse.json({ leagues: result })
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const name = str(body?.name)
    const description = str(body?.description)

    if (!name || !description) {
      return jsonError('missing name or description', 400)
    }
    if (name.length > 40 || description.length > 300) {
      return jsonError('name must be 40 characters or fewer, description 300 or fewer', 400)
    }

    const slug = slugify(name)

    if (!slug) {
      return jsonError('league name must contain letters or numbers', 400)
    }

    const existing = await prisma.league.findFirst({
      where: { OR: [{ name: { equals: name, mode: 'insensitive' } }, { slug }] },
    })

    if (existing) {
      return jsonError('a league with that name already exists', 409)
    }

    // The creator joins their own league.
    const league = await prisma.league.create({
      data: { name, slug, description, members: { create: { userId: user.id } } },
    })

    return NextResponse.json({ league: { ...league, joined: true } }, { status: 201 })
  } catch (error) {
    if (isUniqueViolation(error)) return jsonError('a league with that name already exists', 409)
    return serverError(error)
  }
}
