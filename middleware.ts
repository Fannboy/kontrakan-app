import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // 1. Cek apakah ada cookie 'sb-access-token' (tanda sudah login)
  const token = request.cookies.get('sb-access-token')?.value
  const isLoginPage = request.nextUrl.pathname === '/login'

  // 2. Jika TIDAK ada token dan mencoba buka halaman selain login, tendang ke login!
  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 3. Jika SUDAH login tapi mencoba buka halaman login lagi, arahkan ke dashboard
  if (token && isLoginPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // 4. Jika aman, silakan masuk
  return NextResponse.next()
}

// Tentukan halaman mana saja yang dilindungi (semua halaman)
export const config = {
  matcher: [
    /*
     * Cocokkan semua request path kecuali untuk:
     * - api (API routes)
     * - _next/static (file statis)
     * - _next/image (gambar optimasi)
     * - favicon.ico (file ikon)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}