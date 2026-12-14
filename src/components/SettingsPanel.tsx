'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { LogoutButton } from '@/components/LogoutButton'
import { getMyNotifications, markAllNotificationsRead, markNotificationRead, savePushSubscription } from '@/app/actions/notifications'

const THEME_KEY = 'mawiza_theme'

function applyTheme(mode: 'light' | 'dark') {
  const root = document.documentElement
  root.classList.toggle('dark', mode === 'dark')
  root.setAttribute('data-theme', mode)
  root.style.colorScheme = mode
  try {
    localStorage.setItem(THEME_KEY, mode)
  } catch {
    /* ignore */
  }
}

type Notif = {
  id: string
  kind: string
  title: string
  body: string | null
  url: string | null
  read_at: string | null
  created_at: string
}

function timeAgo(iso: string) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'الآن'
  if (m < 60) return `منذ ${m} د`
  const h = Math.floor(m / 60)
  if (h < 24) return `منذ ${h} س`
  return `منذ ${Math.floor(h / 24)} ي`
}

function vapidToUint8(vapid: string) {
  const padding = '='.repeat((4 - (vapid.length % 4)) % 4)
  const base64 = (vapid + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i)
  return out
}

/**
 * الإعدادات: المظهر + الإشعارات + تسجيل Push + الخروج.
 * نفس الشاشة للثلاث أدوار، وبتستقبل backHref من الصفحة.
 */
export function SettingsPanel({ backHref, onlyNotifications = false }: { backHref: string; onlyNotifications?: boolean }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [items, setItems] = useState<Notif[]>([])
  const [unread, setUnread] = useState(0)
  const [pushMsg, setPushMsg] = useState('')
  const [pending, start] = useTransition()

  const load = useCallback(async () => {
    const r: any = await getMyNotifications()
    if (r?.items) setItems(r.items)
    if (typeof r?.unread === 'number') setUnread(r.unread)
  }, [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      setTheme(saved === 'dark' ? 'dark' : 'light')
    } catch {
      /* ignore */
    }
    load()
  }, [load])

  function pickTheme(mode: 'light' | 'dark') {
    setTheme(mode)
    applyTheme(mode)
  }

  function markRead(id: string) {
    start(async () => {
      await markNotificationRead(id)
      await load()
    })
  }

  function markAll() {
    start(async () => {
      await markAllNotificationsRead()
      await load()
    })
  }

  async function enablePush() {
    setPushMsg('')
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setPushMsg('المتصفح ده مش بيدعم الإشعارات')
        return
      }
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      if (!key) {
        setPushMsg('مفتاح الإشعارات مش مضبوط على السيرفر')
        return
      }
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') {
        setPushMsg('الإذن مرفوض من المتصفح')
        return
      }
      // الـSW بيتسجّل بس لما المستخدم يضغط التفعيل — ومفيش كاش ولا fetch handler فيه
      await navigator.serviceWorker.register('/sw-push-v1.js', { scope: '/' })
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidToUint8(key),
      })
      const json: any = sub.toJSON()
      const r: any = await savePushSubscription({ endpoint: json.endpoint, keys: json.keys })
      setPushMsg(r?.error ? r.error : 'تم تفعيل الإشعارات على الجهاز ده')
    } catch (e: any) {
      setPushMsg(e?.message || 'تعذّر تفعيل الإشعارات')
    }
  }

  return (
    <div className="px-4 space-y-3">
      {!onlyNotifications && (
        <section className="card p-4 space-y-2">
          <h2 className="text-[14px] font-bold">المظهر</h2>
          <div className="grid grid-cols-2 gap-2">
            {(['light', 'dark'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => pickTheme(m)}
                className="rounded-xl py-2.5 text-[13px] font-bold"
                style={{
                  background: theme === m ? '#176b52' : '#fff',
                  color: theme === m ? '#fff' : '#3f4944',
                  border: '1px solid #cde8dc',
                }}
              >
                {m === 'light' ? 'فاتح' : 'داكن'}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="card p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold">الإشعارات {unread > 0 ? `(${unread})` : ''}</h2>
          {unread > 0 && (
            <button type="button" onClick={markAll} disabled={pending} className="text-[12px] font-bold" style={{ color: '#176b52' }}>
              تعليم الكل كمقروء
            </button>
          )}
        </div>
        <div className="space-y-2">
          {items.map((n) => (
            <div
              key={n.id}
              className="rounded-xl p-3"
              style={{ background: n.read_at ? '#fff' : '#e8f7f0', border: '1px solid #e3efe8' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-bold">{n.title}</p>
                  {n.body && (
                    <p className="text-[12px] mt-0.5" style={{ color: '#3f4944' }}>
                      {n.body}
                    </p>
                  )}
                  <p className="text-[10px] mt-1" style={{ color: '#6f7974' }}>
                    {timeAgo(n.created_at)}
                  </p>
                </div>
                {!n.read_at && (
                  <button type="button" onClick={() => markRead(n.id)} className="text-[11px] font-bold shrink-0" style={{ color: '#176b52' }}>
                    تعليم كمقروء
                  </button>
                )}
              </div>
              {n.url && (
                <Link href={n.url} className="inline-block mt-1 text-[11px] font-bold" style={{ color: '#176b52' }}>
                  فتح ←
                </Link>
              )}
            </div>
          ))}
          {items.length === 0 && (
            <p className="text-[12px] text-center py-4" style={{ color: '#6f7974' }}>
              مفيش إشعارات
            </p>
          )}
        </div>
      </section>

      {!onlyNotifications && (
        <section className="card p-4 space-y-2">
          <h2 className="text-[14px] font-bold">إشعارات الجهاز</h2>
          <p className="text-[11px]" style={{ color: '#6f7974' }}>
            بتخليك توصلك تنبيهات الحصص والتقييمات على الموبايل.
          </p>
          {pushMsg && (
            <p className="text-[12px] font-bold" style={{ color: '#176b52' }}>
              {pushMsg}
            </p>
          )}
          <button type="button" onClick={enablePush} className="btn-primary w-full py-2.5 text-[13px]">
            تفعيل الإشعارات
          </button>
        </section>
      )}

      <div className="pt-1">
        <Link href={backHref} className="block text-center text-[13px] font-bold py-2" style={{ color: '#176b52' }}>
          رجوع
        </Link>
        <LogoutButton />
      </div>
    </div>
  )
}

export default SettingsPanel
