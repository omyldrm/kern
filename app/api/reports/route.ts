import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'

// Reports are stored with status "pending" for review in the database.
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const postId = str(body?.postId)
    const reason = str(body?.reason)

    if (!reason) return jsonError('please give a reason', 400)
    if (reason.length > 500) return jsonError('reason must be 500 characters or fewer', 400)

    const post = await prisma.post.findUnique({ where: { id: postId }, select: { userId: true } })
    if (!post) return jsonError('post not found', 404)
    if (post.userId === user.id) return jsonError('you cannot report your own post', 400)

    const existing = await prisma.report.findFirst({
      where: { reporterId: user.id, postId, status: 'pending' },
    })
    if (!existing) {
      await prisma.report.create({ data: { reporterId: user.id, postId, reason } })
    }

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    return serverError(error)
  }
}
