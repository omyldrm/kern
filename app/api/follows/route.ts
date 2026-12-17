import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { isUniqueViolation, jsonError, readJson, serverError, str, unauthorized } from '@/lib/api'

// Follower lists are private: you can only see your own followers.
export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const follows = await prisma.follow.findMany({
      where: { followingId: user.id },
      orderBy: { createdAt: 'desc' },
      select: { follower: { select: { id: true, username: true, avatarUrl: true } } },
    })

    return NextResponse.json({ followers: follows.map(f => f.follower) })
  } catch (error) {
    return serverError(error)
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const body = await readJson(req)
    const userId = str(body?.userId)
    if (userId === user.id) return jsonError('you cannot follow yourself', 400)

    const target = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
    if (!target) return jsonError('user not found', 404)

    try {
      await prisma.follow.create({ data: { followerId: user.id, followingId: userId } })
    } catch (error) {
      if (!isUniqueViolation(error)) throw error // already following
    }

    return NextResponse.json({ following: true })
  } catch (error) {
    return serverError(error)
  }
}

// DELETE /api/follows?userId=<id>
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const userId = req.nextUrl.searchParams.get('userId') ?? ''
    await prisma.follow.deleteMany({ where: { followerId: user.id, followingId: userId } })

    return NextResponse.json({ following: false })
  } catch (error) {
    return serverError(error)
  }
}
