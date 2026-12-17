import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { User } from '@prisma/client'
import { prisma } from '@/lib/db'

export const SESSION_COOKIE = 'kern_session'
const SESSION_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (secret) {
    if (secret.length < 32) throw new Error('AUTH_SECRET must be at least 32 characters long')
    return secret
  }
  if (process.env.NODE_ENV !== 'production') return 'kern-dev-only-insecure-secret-do-not-use'
  throw new Error('AUTH_SECRET is not set')
}

// The signature covers the password hash, so changing the password
// invalidates every session that was issued before the change.
function sign(userId: string, exp: string, passwordHash: string) {
  return createHmac('sha256', getSecret())
    .update(`${userId}.${exp}.${passwordHash}`)
    .digest('base64url')
}

function createSessionToken(user: Pick<User, 'id' | 'passwordHash'>) {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_MAX_AGE)
  return `${user.id}.${exp}.${sign(user.id, exp, user.passwordHash)}`
}

export function setSessionCookie(res: NextResponse, user: Pick<User, 'id' | 'passwordHash'>) {
  res.cookies.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  })
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
}

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null

  const [userId, exp, signature] = token.split('.')
  if (!userId || !exp || !signature) return null
  if (!(Number(exp) > Date.now() / 1000)) return null

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return null

  const expected = Buffer.from(sign(userId, exp, user.passwordHash))
  const given = Buffer.from(signature)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null

  return user
}

export function publicUser(user: User) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
  }
}
