import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Optimistic check only: sends visitors without a session cookie to /login.
// Every API route still verifies the session itself.
export function proxy(request: NextRequest) {
  if (!request.cookies.has('kern_session')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/feed/:path*', '/leagues/:path*', '/account/:path*', '/settings/:path*', '/post/:path*'],
}
