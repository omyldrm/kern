import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'missing email or password' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })

    if (!user) {
      return NextResponse.json(
        { error: 'invalid credentials' },
        { status: 401 }
      )
    }

    const valid = await bcrypt.compare(password, user.passwordHash)

    if (!valid) {
      return NextResponse.json(
        { error: 'invalid credentials' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'something went wrong' }, { status: 500 })
  }
}