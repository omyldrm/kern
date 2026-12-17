import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { jsonError, serverError, unauthorized } from '@/lib/api'

type Ctx = { params: Promise<{ slug: string }> }

async function respond(leagueId: string, joined: boolean) {
  const memberCount = await prisma.leagueMember.count({ where: { leagueId } })
  return NextResponse.json({ joined, memberCount })
}

// Join a league.
export async function POST(_req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const league = await prisma.league.findUnique({ where: { slug: (await params).slug } })
    if (!league) return jsonError('league not found', 404)

    await prisma.leagueMember.upsert({
      where: { userId_leagueId: { userId: user.id, leagueId: league.id } },
      create: { userId: user.id, leagueId: league.id },
      update: {},
    })

    return respond(league.id, true)
  } catch (error) {
    return serverError(error)
  }
}

// Leave a league. Points earned there are lost.
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const league = await prisma.league.findUnique({ where: { slug: (await params).slug } })
    if (!league) return jsonError('league not found', 404)

    await prisma.leagueMember.deleteMany({ where: { userId: user.id, leagueId: league.id } })

    return respond(league.id, false)
  } catch (error) {
    return serverError(error)
  }
}
