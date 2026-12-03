'use client'

import { useState, useTransition, Suspense, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { saveSessionBackup, saveRoleBackup, loadSessionBackup, loadRoleBackup } from '@/lib/session-persist'
import { saveLastRole, type AppRole } from '@/lib/app-prefs'
import { BRAND_LOGO_SRC, BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand-logo'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'

function padPwd(code: string) {
  const c = code.trim()
  if (c.length >= 6) return c
  return (c + c + c + c + c + c).slice(0, 6)
}

function homeForRole(role: string) {
  if (role === 'teacher') return '/teacher'
  if (role === 'supervisor') return '/supervisor'
  if (role === 'parent') return '/parent'
  return '/admin'
}

function LoginForm() {
  const searchParams = useSearchParams()
  const roleHint = searchParams?.get('role') || null
  const roleTitle =
    roleHint === 'teacher'
      ? 'دخول المعلم'
      : roleHint === 'admin'
        ? 'دخول الإدارة'
        : roleHint === 'supervisor'
          ? 'دخول الإشراف'
          : 'تسجيل الدخول'

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const [checking, setChecking] = useState(true)
  const router = useRouter()

  // استعادة الجلسة المحفوظة وتوجيه المستخدم تلقائياً بدون إعادة تسجيل
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const supabase = createClient()
        let {
          data: { session },
        } = await supabase.auth.getSession()

        if (!session) {
          const backup = loadSessionBackup()
          if (backup?.access_token && backup?.refresh_token) {
            const { data } = await supabase.auth.setSession({
              access_token: backup.access_token,
              refresh_token: backup.refresh_token,
            })
            session = data.session
          }
        }

        if (cancelled) return

        if (session?.user) {
          saveSessionBackup(session)
          let role = loadRoleBackup() || ''
          if (!role) {
            try {
              const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .maybeSingle()
              role = String(profile?.role || 'admin')
              saveRoleBackup(role)
            } catch {
              role = 'admin'
            }
          }
          router.replace(homeForRole(role))
          return
        }
      } catch {
        /* ignore */
      }
      if (!cancelled) setChecking(false)
    })()
    return () => {
      cancelled = true
    }
  }, [router])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const raw = code.trim()
    if (!raw) {
      setError('اكتب كود الدخول')
      return
    }

    startTransition(async () => {
      const upper = raw.toUpperCase()
      const domains = ['mawiza.local', 'ashbal.local']

      const attempts: [string, string][] = []
      if (upper === 'ADMIN' || upper === 'ADMINISTRATOR') {
        for (const d of domains) {
          attempts.push([`admin@${d}`, 'MawizaADMIN'])
          attempts.push([`ADMIN@${d}`, 'MawizaADMIN'])
          attempts.push([`admin@${d}`, 'AshbalADMIN'])
          attempts.push([`ADMIN@${d}`, 'AshbalADMIN'])
        }
      } else {
        for (const d of domains) {
          const email = `${upper}@${d}`
          const emailLower = `${raw.toLowerCase()}@${d}`
          attempts.push([email, padPwd(raw)])
          attempts.push([emailLower, padPwd(raw)])
          attempts.push([email, raw])
          attempts.push([emailLower, raw])
        }
      }

      try {
        const supabase = createClient()
        let lastMsg = 'الكود غير صحيح'

        for (const [em, pw] of attempts) {
          const { data, error: err } = await supabase.auth.signInWithPassword({
            email: em,
            password: pw,
          })
          if (!err && data.session) {
            let role = 'admin'
            try {
              const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', data.user!.id)
                .maybeSingle()
              if (profile?.role) role = String(profile.role)
            } catch {
              /* ignore */
            }

            saveSessionBackup(data.session)
            saveRoleBackup(role)
            saveLastRole(role as AppRole)

            const dest = homeForRole(role)
            window.location.assign(dest)
            return
          }
          if (err) lastMsg = err.message || lastMsg
        }

        if (/invalid login|invalid credentials/i.test(lastMsg)) {
          setError('الكود غير صحيح')
        } else if (/network|fetch|failed to fetch/i.test(lastMsg)) {
          setError('مشكلة في الاتصال بالخادم — جرّب نت تاني')
        } else {
          setError(lastMsg)
        }
      } catch (e: any) {
        const msg = String(e?.message || e || '')
        if (/fetch|network|Failed/i.test(msg)) {
          setError('الاتصال بـ Supabase فشل. تأكد إن النت شغال.')
        } else {
          setError(msg || 'خطأ غير متوقع')
        }
      }
    })
  }

  if (checking) {
    return (
      <div className="w-full max-w-sm text-center">
        <p className="text-[13px]" style={{ color: '#6f7974' }}>
          جاري التحقق من الجلسة...
        </p>
      </div>
    )
  }

  return (
    <div className="w-full max-w-sm">
      <div className="text-center mb-6">
        <div
          className="mx-auto mb-3 rounded-2xl overflow-hidden flex items-center justify-center"
          style={{ width: 220, height: 100, background: '#000' }}
        >
          <img
            src={BRAND_LOGO_SRC}
            alt={BRAND_NAME}
            className="object-contain"
            style={{ width: 200, height: 90 }}
          />
        </div>
        <h1 className="text-[22px] font-bold" style={{ color: '#00513c' }}>
          {roleTitle}
        </h1>
        <p className="text-[13px] mt-1 font-semibold" style={{ color: '#176b52' }}>
          {BRAND_NAME}
        </p>
        <p className="text-[12px] mt-0.5" style={{ color: '#6f7974' }}>
          {BRAND_TAGLINE} — بالكود فقط
        </p>
      </div>

      <form onSubmit={submit} className="card p-5 space-y-4">
        <div>
          <label className="block text-[12px] font-semibold mb-1.5" style={{ color: '#3f4944' }}>
            كود الدخول
          </label>
          <input
            className="input text-center text-[18px] tracking-widest"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="username"
            required
            dir="ltr"
            autoFocus
          />
        </div>
        {error && (
          <p
            className="text-[12px] text-center rounded-lg py-2 px-2 break-words"
            style={{ background: '#ffdad6', color: '#93000a' }}
          >
            {error}
          </p>
        )}
        <button type="submit" disabled={isPending} className="btn-primary w-full py-3.5 text-[15px] disabled:opacity-60">
          {isPending ? 'جاري الدخول...' : 'دخول'}
        </button>
      </form>

      <div className="text-center mt-5 space-y-2">
        <div>
          <Link href="/app" className="text-[13px] font-medium" style={{ color: '#176b52' }}>
            ← اختيار نوع الدخول
          </Link>
        </div>
        <div>
          <Link href="/student" className="text-[13px] font-medium" style={{ color: '#176b52' }}>
            بوابة الطالب بالكود
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center p-5" style={{ background: '#eefdf6' }}>
      <Suspense fallback={<p className="text-[13px]" style={{ color: '#6f7974' }}>جاري التحميل...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  )
}
