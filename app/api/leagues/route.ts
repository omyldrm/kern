import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function GET() {
  try {
    const leagues = await prisma.league.findMany({
      orderBy: { createdAt: 'asc' },
      include: { _count: { select: { members: true, posts: true } } },
    })

    return NextResponse.json({ leagues })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'something went wrong' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, description } = await req.json()

    if (typeof name !== 'string' || typeof description !== 'string' || !name.trim() || !description.trim()) {
      return NextResponse.json(
        { error: 'missing name or description' },
        { status: 400 }
      )
    }

    const slug = slugify(name)

    if (!slug) {
      return NextResponse.json(
        { error: 'league name must contain letters or numbers' },
        { status: 400 }
      )
    }

    const existing = await prisma.league.findFirst({
      where: { OR: [{ name: name.trim() }, { slug }] },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'a league with that name already exists' },
        { status: 409 }
      )
    }

    const league = await prisma.league.create({
      data: { name: name.trim(), slug, description: description.trim() },
    })

    return NextResponse.json({ league }, { status: 201 })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'something went wrong' }, { status: 500 })
  }
}
