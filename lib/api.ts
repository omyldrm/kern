import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export const unauthorized = () => jsonError('please sign in.', 401)

export function serverError(error: unknown) {
  console.error(error)
  return jsonError('something went wrong', 500)
}

/** Parses a JSON request body, returning null instead of throwing on bad input. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null
  } catch {
    return null
  }
}

export function str(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function isUniqueViolation(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
}
