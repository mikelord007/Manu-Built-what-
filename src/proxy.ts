import { NextResponse, type NextRequest } from 'next/server'
import { goalsYear } from './lib/calendar'

// Select prerendered pages so the homepage and /goals change together at
// midnight in India without waiting for cache revalidation or a new build.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const path = url.pathname.replace(/\/$/, '') || '/'
  if (path === '/goals/2027' || path === '/home-2027') {
    url.pathname = path === '/home-2027' ? '/' : '/goals'
    return NextResponse.redirect(url)
  }

  const live = goalsYear(new Date()) === 2027
  if (path === '/') {
    if (!live) return NextResponse.next()
    url.pathname = '/home-2027'
    return NextResponse.rewrite(url)
  }
  // Links copied from the current goals page in 2026 outlive the rollover.
  if (live && url.searchParams.get('recap') === 'half-marathon') {
    url.pathname = '/goals/2026'
    return NextResponse.redirect(url)
  }
  const preview = url.searchParams.get('preview') === '2027'
  if (preview && live) {
    url.searchParams.delete('preview')
    return NextResponse.redirect(url)
  }
  if (preview || live) {
    url.pathname = '/goals/2027'
    const response = NextResponse.rewrite(url)
    if (preview) response.headers.set('X-Robots-Tag', 'noindex')
    return response
  }
  return NextResponse.next()
}

export const config = { matcher: ['/', '/home-2027', '/goals', '/goals/2027'] }
