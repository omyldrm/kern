import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { publicUser, setSessionCookie } from '@/lib/auth'
import { jsonError, readJson, serverError, str } from '@/lib/api'

export async function POST(req: Request) {
  try {
    const body = await readJson(req)
    const email = str(body?.email)
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!email || !password) {
      return jsonError('missing email or password', 400)
    }

    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    })

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return jsonError('invalid credentials', 401)
    }

    const res = NextResponse.json({ user: publicUser(user) })
    setSessionCookie(res, user)
    return res
  } catch (error) {
    return serverError(error)
  }
}
