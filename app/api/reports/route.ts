import { NextResponse } from 'next/server'

// TODO: not implemented yet
function notImplemented() {
  return NextResponse.json({ error: 'not implemented yet' }, { status: 501 })
}

export const GET = notImplemented
export const POST = notImplemented
