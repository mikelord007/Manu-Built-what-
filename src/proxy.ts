import { NextResponse, type NextRequest } from 'next/server'
import { goalsYear } from './lib/calendar'

// Select a prerendered page before rendering so /goals can change at
// midnight in India without waiting for cache revalidation or a new build.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  if (url.pathname.replace(/\/$/, '') === '/goals/2027') {
    url.pathname = '/goals'
    return NextResponse.redirect(url)
  }

  const live = goalsYear(new Date()) === 2027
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

export const config = { matcher: ['/goals', '/goals/2027'] }
