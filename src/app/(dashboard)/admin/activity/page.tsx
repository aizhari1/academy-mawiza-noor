import { createClient } from '@/lib/supabase/server'
import { serviceClient } from '@/lib/supabase/service'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const HIDDEN_ACTIONS = new Set([
  'session_report','attendance','mark_attendance','teacher_delete_session','teacher_update_session',
  'add_teacher_session','delete_attendance_settle','reduce_session_remove','reduce_session_remove_admin_only',
  'session_num','session_teacher_eval','align_counter','set_last_session','deleted_session','whatsapp_report',
  'cron_daily','cron_teacher_reminders',
])

const actionLabel: Record<string, string> = {
  teacher_session_rate: 'تعديل سعر حصة معلم',
  teacher_settlement: 'صرف راتب معلم',
  teacher_note: 'ملاحظة على معلم',
  chat_message: 'رسالة شات',
  payment_reminder: 'تذكير مالي',
  student_update: 'تعديل بيانات طالب',
  student_status: 'تغيير حالة طالب',
  change_status: 'تغيير حالة طالب',
  trial_add: 'إضافة طالب تجريبي',
  teacher_absence: 'تسجيل غياب معلم',
  trial_report: 'تقرير حصة تجريبية',
  parent_evaluation: 'تقييم ولي أمر',
  admin_teacher_eval: 'تقييم الإدارة لمعلم',
  supervisor_eval: 'نقاط إشراف',
  delete_payment: 'حذف دفعة',
  supervisor_edit_student: 'تعديل طالب (مشرف)',
  add_payment: 'إضافة دفعة',
  update_payment: 'تعديل دفعة',
  supervisor_payment: 'دفعة من المشرف',
  create_student: 'إضافة طالب',
  add_student: 'إضافة طالب',
  delete_student: 'حذف طالب',
  create_package: 'إنشاء باقة',
  update_package: 'تعديل باقة',
  assign_teacher: 'تعيين معلم',
  unassign_teacher: 'إلغاء تعيين معلم',
  settle_salary: 'تسوية راتب',
  finance_expense: 'مصروف مالي',
  month_archive: 'أرشفة شهر',
  login: 'تسجيل دخول',
  logout: 'تسجيل خروج',
  session_report: 'تسجيل حضور',
}

function humanAction(a: string | null | undefined): string {
  if (!a) return 'حدث'
  if (actionLabel[a]) return actionLabel[a]
  return a.replace(/_/g, ' ')
}

function linesFromDetails(details: unknown): string[] {
  if (!details) return []
  let d: any = details
  if (typeof d === 'string') {
    try { d = JSON.parse(d) } catch { return [d] }
  }
  if (typeof d !== 'object' || Array.isArray(d)) return []
  const out: string[] = []
  for (const [k, v] of Object.entries(d)) {
    if (k === 'actor' || k === 'at' || k === 'actor_id') continue
    if (v === null || v === undefined || v === '') continue
    if (typeof v === 'object') continue
    out.push(`${k}: ${String(v)}`)
  }
  return out.slice(0, 12)
}

export default async function ActivityLogPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (!['admin', 'supervisor'].includes(String(me?.role || ''))) redirect('/login')

  let sb: any = supabase
  try { sb = serviceClient() } catch { sb = supabase }

  const { data: raw } = await sb
    .from('activity_log')
    .select('id, action, details, created_at, actor_id')
    .order('created_at', { ascending: false })
    .limit(500)

  const logs = (raw || []).filter((l: any) => !HIDDEN_ACTIONS.has(String(l.action || ''))).slice(0, 150)

  const actorIds = Array.from(new Set(logs.map((l: any) => l.actor_id).filter(Boolean))) as string[]
  const actorNames: Record<string, string> = {}
  if (actorIds.length) {
    const { data: profiles } = await sb.from('profiles').select('id, full_name, code').in('id', actorIds)
    for (const p of profiles || []) {
      actorNames[p.id] = p.full_name || p.code || 'مستخدم'
    }
  }

  return (
    <div className="min-h-dvh max-w-lg mx-auto pb-20" style={{ background: '#eefdf6' }}>
      <header className="px-4 py-3 flex items-center gap-3">
        <Link href="/admin" className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
        </Link>
        <div>
          <h1 className="text-[16px] font-bold" style={{ color: '#00513c' }}>سجل النشاط</h1>
          <p className="text-[11px]" style={{ color: '#6f7974' }}>{logs.length} حدث · بدون حلقات الحضور</p>
        </div>
      </header>
      <div className="px-4 space-y-2">
        {logs.map((l: any) => {
          const lines = linesFromDetails(l.details)
          const actor = l.actor_id ? actorNames[l.actor_id] : null
          return (
            <div key={l.id} className="card p-3">
              <div className="flex justify-between gap-2 items-start">
                <p className="text-[13px] font-bold" style={{ color: '#00513c' }}>{humanAction(l.action)}</p>
                <p className="text-[10px] shrink-0" style={{ color: '#6f7974' }}>
                  {l.created_at ? new Date(l.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Cairo' }) : '—'}
                </p>
              </div>
              <p className="text-[12px] font-bold mt-1" style={{ color: actor ? '#176b52' : '#9aa5a0' }}>
                {actor ? `بواسطة: ${actor}` : 'بواسطة: نظام / غير معروف'}
              </p>
              {lines.length > 0 && (
                <ul className="mt-1.5 space-y-0.5">
                  {lines.map((line, i) => (
                    <li key={i} className="text-[11px]" style={{ color: '#3f4944' }}>{line}</li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
        {logs.length === 0 && (
          <p className="text-center text-[13px] py-8" style={{ color: '#6f7974' }}>لا أحداث مهمة بعد</p>
        )}
      </div>
    </div>
  )
}
