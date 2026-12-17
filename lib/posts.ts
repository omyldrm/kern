import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import type { PostDTO } from '@/types'

export function postInclude(viewerId: string) {
  return {
    user: { select: { id: true, username: true, avatarUrl: true } },
    league: { select: { name: true, slug: true } },
    garmentTags: { select: { brand: true, itemName: true, price: true, currency: true } },
    likes: { where: { userId: viewerId }, select: { id: true } },
    _count: { select: { likes: true, comments: true } },
  } satisfies Prisma.PostInclude
}

type PostWithRelations = Prisma.PostGetPayload<{ include: ReturnType<typeof postInclude> }>

export async function getFollowingIds(viewerId: string) {
  const rows = await prisma.follow.findMany({
    where: { followerId: viewerId },
    select: { followingId: true },
  })
  return new Set(rows.map(r => r.followingId))
}

export function toPostDTO(post: PostWithRelations, viewerId: string, followingIds: Set<string>): PostDTO {
  return {
    id: post.id,
    mediaUrl: post.mediaUrl,
    mediaType: post.mediaType === 'video' ? 'video' : 'image',
    caption: post.caption,
    createdAt: post.createdAt.toISOString(),
    author: post.user,
    league: post.league,
    garments: post.garmentTags,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
    likedByMe: post.likes.length > 0,
    isMine: post.userId === viewerId,
    followingAuthor: followingIds.has(post.userId),
  }
}

/** Monday 00:00 UTC of the current week: the start of the weekly leaderboard. */
export function startOfWeek(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const daysSinceMonday = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - daysSinceMonday)
  return d
}

/** Turns free-text prices like "€120", "1,200" or "12,50 EUR" into a number and currency code. */
export function parsePrice(raw: string): { price: number | null; currency: string | null } {
  const s = raw.trim()
  if (!s) return { price: null, currency: null }

  let currency: string | null = null
  if (s.includes('€') || /eur/i.test(s)) currency = 'EUR'
  else if (s.includes('£') || /gbp/i.test(s)) currency = 'GBP'
  else if (s.includes('¥') || /jpy/i.test(s)) currency = 'JPY'
  else if (s.includes('$') || /usd/i.test(s)) currency = 'USD'

  const digits = s.replace(/[^0-9.,]/g, '')
  // "12,50" / "1.200,50" use a decimal comma; otherwise commas are thousands separators.
  const normalized = /,\d{1,2}$/.test(digits)
    ? digits.replace(/\./g, '').replace(',', '.')
    : digits.replace(/,/g, '')
  const price = parseFloat(normalized)

  return { price: Number.isFinite(price) ? price : null, currency }
}
