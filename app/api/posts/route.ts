import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { isOwnMediaUrl, getCloudinaryConfig } from '@/lib/cloudinary'
import { getFollowingIds, parsePrice, postInclude, toPostDTO } from '@/lib/posts'
import { jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'

const PAGE_SIZE = 30

// GET /api/posts?feed=following | ?feed=explore | ?league=<slug> | ?user=me | ?user=<id>
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const params = req.nextUrl.searchParams
    const feed = params.get('feed')
    const leagueSlug = params.get('league')
    const userParam = params.get('user')

    const followingIds = await getFollowingIds(user.id)

    let where: Prisma.PostWhereInput
    let orderBy: Prisma.PostOrderByWithRelationInput[] = [{ createdAt: 'desc' }]

    if (feed === 'following') {
      const memberships = await prisma.leagueMember.findMany({
        where: { userId: user.id },
        select: { leagueId: true },
      })
      where = {
        OR: [
          { userId: { in: [...followingIds, user.id] } },
          { leagueId: { in: memberships.map(m => m.leagueId) } },
        ],
      }
    } else if (feed === 'explore') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      where = { createdAt: { gte: weekAgo } }
      orderBy = [{ likes: { _count: 'desc' } }, { createdAt: 'desc' }]
    } else if (leagueSlug) {
      where = { league: { slug: leagueSlug } }
    } else if (userParam) {
      where = { userId: userParam === 'me' ? user.id : userParam }
    } else {
      return jsonError('specify feed, league or user', 400)
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy,
      take: PAGE_SIZE,
      include: postInclude(user.id),
    })

    return NextResponse.json({ posts: posts.map(p => toPostDTO(p, user.id, followingIds)) })
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    if (!getCloudinaryConfig()) return jsonError('uploads are not set up yet (missing Cloudinary keys).', 503)

    const body = await readJson(req)
    const mediaUrl = str(body?.mediaUrl)
    const mediaType = body?.mediaType === 'video' ? 'video' : body?.mediaType === 'image' ? 'image' : null
    const caption = str(body?.caption)
    const leagueSlug = str(body?.league)
    const rawGarments = Array.isArray(body?.garments) ? body.garments : []

    if (!mediaUrl || !mediaType) return jsonError('add a photo or video first', 400)
    if (!isOwnMediaUrl(mediaUrl, 'post')) return jsonError('invalid media', 400)
    if (!leagueSlug) return jsonError('pick a league to post to', 400)
    if (caption.length > 2200) return jsonError('caption must be 2200 characters or fewer', 400)

    const garments = rawGarments
      .filter((g): g is Record<string, unknown> => !!g && typeof g === 'object')
      .map(g => ({ brand: str(g.brand), itemName: str(g.item), ...parsePrice(str(g.price)) }))
      .filter(g => g.brand || g.itemName)

    if (garments.length > 10) return jsonError('tag at most 10 garments', 400)
    if (garments.some(g => g.brand.length > 60 || g.itemName.length > 80)) {
      return jsonError('garment names are too long', 400)
    }

    const league = await prisma.league.findUnique({ where: { slug: leagueSlug } })
    if (!league) return jsonError('league not found', 404)

    const post = await prisma.$transaction(async tx => {
      // Posting to a league makes you a member, so you can earn points there.
      await tx.leagueMember.upsert({
        where: { userId_leagueId: { userId: user.id, leagueId: league.id } },
        create: { userId: user.id, leagueId: league.id },
        update: {},
      })
      return tx.post.create({
        data: {
          userId: user.id,
          leagueId: league.id,
          mediaUrl,
          mediaType,
          caption: caption || null,
          garmentTags: { create: garments },
        },
        include: postInclude(user.id),
      })
    })

    return NextResponse.json({ post: toPostDTO(post, user.id, new Set()) }, { status: 201 })
  } catch (error) {
    return serverError(error)
  }
}

// DELETE /api/posts?id=<postId>: delete one of your own posts.
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = req.nextUrl.searchParams.get('id') ?? ''
    const post = await prisma.post.findUnique({ where: { id } })
    if (!post) return jsonError('post not found', 404)
    if (post.userId !== user.id) return jsonError('you can only delete your own posts', 403)

    await prisma.$transaction(async tx => {
      // Take back the points this post earned (self-likes never earned any).
      const earned = await tx.like.count({ where: { postId: id, userId: { not: user.id } } })
      if (earned > 0) {
        const member = await tx.leagueMember.findUnique({
          where: { userId_leagueId: { userId: user.id, leagueId: post.leagueId } },
        })
        if (member) {
          await tx.leagueMember.update({
            where: { id: member.id },
            data: { allTimePoints: Math.max(0, member.allTimePoints - earned) },
          })
        }
      }
      await tx.post.delete({ where: { id } })
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    return serverError(error)
  }
}
