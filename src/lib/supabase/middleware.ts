import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const ROLE_COOKIE = 'mawiza_role'
const ROLE_MAX_AGE = 60 * 60 * 24 * 30

function homeForRole(r: string) {
  if (r === 'teacher') return '/teacher'
  if (r === 'supervisor') return '/supervisor'
  if (r === 'parent') return '/parent'
  return '/admin'
}

/** أي مسار شغل يومي للإشراف — يعدي لو فيه جلسة */
function isStaffWorkPath(pathname: string): boolean {
  if (pathname.startsWith('/supervisor')) return true
  if (pathname.includes('session-desk')) return true
  if (pathname.includes('session-eval')) return true
  if (pathname.includes('session-settle')) return true
  if (pathname.includes('teacher-absences')) return true
  if (pathname.includes('teacher-eval')) return true
  if (pathname.includes('/admin/today')) return true
  if (pathname.includes('/admin/attended')) return true
  if (pathname.includes('/admin/students')) return true
  if (pathname.includes('/admin/student-hub')) return true
  if (pathname.includes('/admin/fixed-schedule')) return true
  if (pathname.includes('/admin/schedule')) return true
  if (pathname.includes('/admin/transfer')) return true
  if (pathname.includes('/admin/certificates')) return true
  if (pathname.includes('/admin/finance')) return true
  if (pathname.includes('/admin/notes')) return true
  if (pathname.includes('/admin/chat')) return true
  if (pathname.includes('/admin/evaluations')) return true
  if (pathname.includes('/admin/subscriptions-log')) return true
  if (pathname.includes('/admin/edit-session')) return true
  if (pathname.includes('/admin/sessions-detail')) return true
  if (pathname.includes('/admin/families')) return true
  if (pathname.includes('/admin/reports')) return true
  if (pathname.includes('/admin/trials')) return true
  if (pathname.includes('/admin/bulk-fees')) return true
  return false
}

/** صفحات الإدارة فقط — ممنوعة على الإشراف */
function isAdminOnly(pathname: string): boolean {
  if (pathname === '/admin' || pathname === '/admin/') return true
  const blocked = [
    '/admin/users',
    '/admin/payroll',
    '/admin/cashbox',
    '/admin/income',
    '/admin/permissions',
    '/admin/landing',
    '/admin/features',
    '/admin/packages',
    '/admin/activity',
    '/admin/analytics',
    '/admin/monthly',
    '/admin/more',
    '/admin/settings',
    '/admin/courses',
    '/admin/recommendations',
    '/admin/supervisors',
    '/admin/cumulative',
  ]
  return blocked.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://plcynebifuyklfakzjyp.supabase.co'
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_q1Vwrqpk0VzVLKOW0R_8IA_lUNwoTvr'

  const pathname = request.nextUrl.pathname
  const isPublic =
    pathname === '/' ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/evaluate') ||
    pathname.startsWith('/certificate') ||
    pathname.startsWith('/student') ||
    pathname.startsWith('/portal') ||
    pathname.startsWith('/app') ||
    pathname.startsWith('/api/student-portal')

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|webp|css|js|woff2?)$/)
  ) {
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, {
              ...options,
              maxAge: options?.maxAge ?? 60 * 60 * 24 * 30,
              sameSite: 'lax',
              path: '/',
            })
          )
        },
      },
    })

    const sessionPromise = supabase.auth.getSession()
    const timeout = new Promise<{ data: { session: null } }>((resolve) =>
      setTimeout(() => resolve({ data: { session: null } }), 1500)
    )
    const {
      data: { session },
    } = (await Promise.race([sessionPromise, timeout])) as any
    const user = session?.user

    if (!user && !isPublic) {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = '/login'
      redirectUrl.search = ''
      return NextResponse.redirect(redirectUrl)
    }

    if (user && !isPublic) {
      let role = request.cookies.get(ROLE_COOKIE)?.value || ''

      if (!role || !['admin', 'teacher', 'supervisor', 'parent'].includes(role)) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle()
          role = String(profile?.role || 'admin')
        } catch {
          role = 'admin'
        }
        supabaseResponse.cookies.set(ROLE_COOKIE, role, {
          maxAge: ROLE_MAX_AGE,
          sameSite: 'lax',
          path: '/',
          httpOnly: false,
        })
      }

      const deny = () => {
        const redirectUrl = request.nextUrl.clone()
        redirectUrl.pathname = homeForRole(role)
        redirectUrl.search = ''
        const res = NextResponse.redirect(redirectUrl)
        res.cookies.set(ROLE_COOKIE, role, {
          maxAge: ROLE_MAX_AGE,
          sameSite: 'lax',
          path: '/',
        })
        return res
      }

      if (pathname.startsWith('/admin')) {
        if (role === 'admin') {
          // ok
        } else if (role === 'supervisor' && isStaffWorkPath(pathname) && !isAdminOnly(pathname)) {
          // ok
        } else {
          return deny()
        }
      }

      if (pathname.startsWith('/teacher') && role !== 'teacher' && role !== 'admin') {
        return deny()
      }

      if (pathname.startsWith('/supervisor') && role !== 'supervisor' && role !== 'admin') {
        return deny()
      }

    }

    if (!user && isPublic && request.cookies.get(ROLE_COOKIE)) {
      supabaseResponse.cookies.set(ROLE_COOKIE, '', { maxAge: 0, path: '/' })
    }
  } catch {
    return NextResponse.next({ request })
  }

  return supabaseResponse
}
