import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { jsonError, serverError, unauthorized } from '@/lib/api'
import { startOfWeek } from '@/lib/posts'
import type { LeaderboardEntryDTO, LeagueDetailDTO } from '@/types'

// League details, this week's leaderboard and the latest season champion.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const { slug } = await params
    const league = await prisma.league.findUnique({
      where: { slug },
      include: {
        _count: { select: { members: true } },
        members: { where: { userId: user.id }, select: { id: true } },
      },
    })
    if (!league) return jsonError('league not found', 404)

    // Weekly points: one point per like received this week on a post in this league.
    const [weeklyLikes, champion] = await Promise.all([
      prisma.like.findMany({
        where: { leagueId: league.id, createdAt: { gte: startOfWeek() } },
        select: { userId: true, post: { select: { userId: true } } },
      }),
      prisma.seasonChampion.findFirst({
        where: { leagueId: league.id },
        orderBy: { season: { endsAt: 'desc' } },
        select: { season: { select: { name: true } }, user: { select: { username: true } } },
      }),
    ])

    const points = new Map<string, number>()
    for (const like of weeklyLikes) {
      if (like.userId === like.post.userId) continue // self-likes don't count
      points.set(like.post.userId, (points.get(like.post.userId) ?? 0) + 1)
    }

    const top = [...points.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
    const users = await prisma.user.findMany({
      where: { id: { in: top.map(([id]) => id) } },
      select: { id: true, username: true, avatarUrl: true },
    })
    const byId = new Map(users.map(u => [u.id, u]))
    const leaderboard: LeaderboardEntryDTO[] = top.flatMap(([id, pts]) => {
      const u = byId.get(id)
      return u ? [{ user: u, points: pts }] : []
    })

    const detail: LeagueDetailDTO = {
      id: league.id,
      name: league.name,
      slug: league.slug,
      description: league.description,
      memberCount: league._count.members,
      joined: league.members.length > 0,
    }

    return NextResponse.json({
      league: detail,
      leaderboard,
      champion: champion ? { season: champion.season.name, username: champion.user.username } : null,
    })
  } catch (error) {
    return serverError(error)
  }
}
