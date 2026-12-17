import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'
import type { CommentDTO } from '@/types'

const authorSelect = { select: { id: true, username: true, avatarUrl: true } } as const

// GET /api/comments?postId=<id>
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const postId = req.nextUrl.searchParams.get('postId') ?? ''
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } })
    if (!post) return jsonError('post not found', 404)

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      take: 200,
      include: { user: authorSelect },
    })

    const result: CommentDTO[] = comments.map(c => ({
      id: c.id,
      body: c.body,
      createdAt: c.createdAt.toISOString(),
      author: c.user,
      // You can remove your own comments and any comment on your own post.
      canDelete: c.userId === user.id || post.userId === user.id,
    }))

    return NextResponse.json({ comments: result })
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const postId = str(body?.postId)
    const text = str(body?.body)

    if (!text) return jsonError('comment cannot be empty', 400)
    if (text.length > 500) return jsonError('comments must be 500 characters or fewer', 400)

    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } })
    if (!post) return jsonError('post not found', 404)

    const comment = await prisma.comment.create({
      data: { postId, userId: user.id, body: text },
      include: { user: authorSelect },
    })

    const result: CommentDTO = {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      author: comment.user,
      canDelete: true,
    }

    return NextResponse.json({ comment: result }, { status: 201 })
  } catch (error) {
    return serverError(error)
  }
}

// DELETE /api/comments?id=<commentId>
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = req.nextUrl.searchParams.get('id') ?? ''
    const comment = await prisma.comment.findUnique({
      where: { id },
      include: { post: { select: { userId: true } } },
    })
    if (!comment) return jsonError('comment not found', 404)
    if (comment.userId !== user.id && comment.post.userId !== user.id) {
      return jsonError('you cannot delete this comment', 403)
    }

    await prisma.comment.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    return serverError(error)
  }
}
