import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { isUniqueViolation, jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'

// A like is worth one point to the post's author in that post's league.
// Liking your own post is allowed but earns nothing.

async function respond(postId: string, liked: boolean) {
  const likeCount = await prisma.like.count({ where: { postId } })
  return NextResponse.json({ liked, likeCount })
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const postId = str(body?.postId)
    const post = await prisma.post.findUnique({ where: { id: postId } })
    if (!post) return jsonError('post not found', 404)

    try {
      await prisma.$transaction(async tx => {
        await tx.like.create({ data: { userId: user.id, postId, leagueId: post.leagueId } })
        if (post.userId !== user.id) {
          await tx.leagueMember.updateMany({
            where: { userId: post.userId, leagueId: post.leagueId },
            data: { allTimePoints: { increment: 1 } },
          })
        }
      })
    } catch (error) {
      if (!isUniqueViolation(error)) throw error // already liked: nothing to do
    }

    return respond(postId, true)
  } catch (error) {
    return serverError(error)
  }
}

// DELETE /api/likes?postId=<id>
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const postId = req.nextUrl.searchParams.get('postId') ?? ''
    const post = await prisma.post.findUnique({ where: { id: postId } })
    if (!post) return jsonError('post not found', 404)

    await prisma.$transaction(async tx => {
      const { count } = await tx.like.deleteMany({ where: { userId: user.id, postId } })
      if (count > 0 && post.userId !== user.id) {
        await tx.leagueMember.updateMany({
          where: { userId: post.userId, leagueId: post.leagueId, allTimePoints: { gt: 0 } },
          data: { allTimePoints: { decrement: 1 } },
        })
      }
    })

    return respond(postId, false)
  } catch (error) {
    return serverError(error)
  }
}
