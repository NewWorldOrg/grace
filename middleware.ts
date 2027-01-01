import { NextRequest, NextResponse } from 'next/server'
import { createServerApiClient } from 'client/serverApiClient'
import { ServiceProblemError } from 'repository/read'
import { userRepository } from 'repository/userRepository'
import { THEME_COOKIE } from '@/lib/theme'

function redirectToLoginPage(request: NextRequest) {
  const returnTo = request.nextUrl.pathname + request.nextUrl.search
  const loginUrl = new URL('/auth/login', request.url)
  loginUrl.searchParams.set('return_to', returnTo)
  return NextResponse.redirect(loginUrl)
}

async function currentUserOf(request: NextRequest) {
  const cookie = request.headers.get('cookie') ?? ''
  const apiClient = createServerApiClient({ cookie })
  try {
    return { user: await userRepository.getCurrentUser(apiClient) }
  } catch (error) {
    if (error instanceof ServiceProblemError) return 'service problem'
    throw error
  }
}

export async function middleware(request: NextRequest) {
  // テーマ設定 Cookie を x-theme-mode ヘッダーとして転送し、layout が SSR 時点で
  // 初期テーマを確定できるようにする。未設定・不明値は `system`（クライアントで
  // prefers-color-scheme を解決）。
  const themeCookie =
    request.cookies.get(THEME_COOKIE)?.value ??
    request.cookies.get('grace-theme-mode')?.value
  const themeMode =
    themeCookie === 'dark' ||
    themeCookie === 'light' ||
    themeCookie === 'system'
      ? themeCookie
      : 'system'
  const sidebarOpen = request.cookies.get('grace-sidebar-open')?.value ?? 'true'
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-theme-mode', themeMode)
  requestHeaders.set(
    'x-sidebar-open',
    sidebarOpen === 'false' ? 'false' : 'true',
  )

  if (
    request.nextUrl.pathname.match(/^\/(dashboard|settings|medication)(\/|$)/)
  ) {
    const current = await currentUserOf(request)
    if (current === 'service problem') {
      return NextResponse.next({ request: { headers: requestHeaders } })
    }
    const currentUser = current.user

    if (!currentUser) {
      return redirectToLoginPage(request)
    }

    if (!currentUser.isRegistered) {
      return NextResponse.redirect(new URL('/setup', request.url))
    }
  }

  if (request.nextUrl.pathname === '/setup') {
    const current = await currentUserOf(request)
    if (current === 'service problem') {
      return NextResponse.next({ request: { headers: requestHeaders } })
    }
    const currentUser = current.user

    if (!currentUser) {
      return redirectToLoginPage(request)
    }

    if (currentUser.isRegistered) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
