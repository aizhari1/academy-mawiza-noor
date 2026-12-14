'use client'

import { Suspense, useEffect, useState, useTransition } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { saveSessionTeacherEval } from '@/app/(dashboard)/admin/session-eval/actions'
import { logTeacherAbsence } from '@/app/(dashboard)/admin/teacher-absences/actions'
import { todayKey } from '@/lib/dues'
import SessionEvalFields, { Chip, EMPTY_EVAL, missingFields, type SessionEvalValues } from '@/components/SessionEvalFields'
import { ArabicDateField } from '@/components/ArabicDateField'

type Student = {
  id: string
  name: string
  code: string | null
  teacher_id: string | null
  teachers?: { id: string; name: string } | null
}

function MissingList({ items }: { items: string[] }) {
  if (!items.length) return null
  return (
    <div className="rounded-xl p-3" style={{ background: '#fff4d6' }}>
      <p className="text-[12px] font-bold mb-1.5" style={{ color: '#755b1b' }}>
        ناقص:
      </p>
      <ul className="space-y-1">
        {items.map((i) => (
          <li key={i} className="text-[12px]" style={{ color: '#755b1b' }}>
            • {i}
          </li>
        ))}
      </ul>
    </div>
  )
}

function SessionDeskInner({ backHref }: { backHref: string }) {
  const sp = useSearchParams()
  const studentId = sp.get('student') || ''
  const slot = sp.get('time') || ''
  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)
  const [missing, setMissing] = useState<string[]>([])
  const [pending, start] = useTransition()

  const [teacherPresent, setTeacherPresent] = useState<'حضر' | 'غاب' | null>(null)
  const [todayStatus, setTodayStatus] = useState<string | null>(null)
  const [values, setValues] = useState<SessionEvalValues>(EMPTY_EVAL)
  const [sessionDate, setSessionDate] = useState(todayKey())

  useEffect(() => {
    if (!studentId) {
      setLoading(false)
      return
    }
    const sb = createClient()
    ;(async () => {
      setLoading(true)
      const [{ data: s }, { data: att }, { data: abs }] = await Promise.all([
        sb.from('students').select('id, name, code, teacher_id, teachers(id, name)').eq('id', studentId).maybeSingle(),
        sb
          .from('attendance')
          .select('status')
          .eq('student_id', studentId)
          .eq('session_date', todayKey())
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        sb
          .from('activity_log')
          .select('id, details')
          .eq('action', 'teacher_absence')
          .gte('created_at', `${todayKey()}T00:00:00`)
          .limit(30),
      ])
      setStudent((s as any) || null)
      setTodayStatus((att as any)?.status || null)
      const tid = (s as any)?.teacher_id
      if (tid && abs) {
        const hit = abs.some((row: any) => {
          const d = row.details || {}
          return d.teacher_id === tid && (d.absence_date === todayKey() || !d.absence_date)
        })
        if (hit) setTeacherPresent('غاب')
      }
      setLoading(false)
    })()
  }, [studentId])

  function markTeacher(kind: 'حضر' | 'غاب') {
    if (!student?.teacher_id) {
      setMsg({ type: 'err', text: 'لا يوجد معلم مرتبط بالطالب' })
      return
    }
    setMsg(null)
    if (kind === 'حضر') {
      setTeacherPresent('حضر')
      return
    }
    start(async () => {
      const fd = new FormData()
      fd.set('teacher_id', student.teacher_id!)
      fd.set('absence_date', sessionDate || todayKey())
      fd.set('reason', `غياب من تقييم حلقة ${student.name}${slot ? ` · ${slot}` : ''}`)
      const r = await logTeacherAbsence(fd)
      if ((r as any)?.error) {
        setMsg({ type: 'err', text: (r as any).error })
        return
      }
      setTeacherPresent('غاب')
      setMsg({ type: 'ok', text: 'تم تسجيل غياب المعلم' })
    })
  }

  function saveAll(e: React.FormEvent) {
    e.preventDefault()
    if (!student?.teacher_id) {
      setMsg({ type: 'err', text: 'لا يوجد معلم مرتبط بالطالب' })
      return
    }
    const miss = [...(teacherPresent ? [] : ['حضور المعلم']), ...missingFields(values)]
    setMissing(miss)
    if (miss.length) {
      setMsg({ type: 'err', text: 'كمّل الحقول الناقصة' })
      return
    }
    setMsg(null)
    const fd = new FormData()
    fd.set('teacher_id', student.teacher_id)
    fd.set('student_id', student.id)
    fd.set('session_date', sessionDate)
    fd.set('presence', String(values.presence))
    fd.set('camera', String(values.camera))
    fd.set('interaction', String(values.interaction))
    fd.set('performance', String(values.performance))
    fd.set('quality', String(values.quality))
    fd.set('memorization', String(values.work.memorization))
    fd.set('tajweed', String(values.work.tajweed))
    fd.set('review', String(values.work.review))
    fd.set('homework', String(values.work.homework))
    fd.set('notes', values.notes)
    fd.set('teacher_presence', teacherPresent || '')
    start(async () => {
      const r: any = await saveSessionTeacherEval(fd)
      if (r?.error) {
        setMsg({ type: 'err', text: r.error })
        if (Array.isArray(r.missing)) setMissing(r.missing)
        return
      }
      setMsg({ type: 'ok', text: r?.message || 'تم حفظ تقييم الحلقة — هيظهر للإدارة والمعلم' })
      setMissing([])
    })
  }

  if (!studentId) {
    return (
      <div className="p-6">
        <p className="text-center text-[14px]" style={{ color: '#6f7974' }}>
          اضغط على طالب من مواعيد اليوم
        </p>
        <Link href={backHref} className="btn-primary block text-center mt-4 py-3">
          مواعيد اليوم
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <p className="text-center py-10" style={{ color: '#6f7974' }}>
        جاري التحميل...
      </p>
    )
  }

  if (!student) {
    return (
      <div className="p-6">
        <p className="text-center" style={{ color: '#ba1a1a' }}>
          الطالب غير موجود
        </p>
        <Link href={backHref} className="block text-center mt-3 font-bold" style={{ color: '#176b52' }}>
          رجوع
        </Link>
      </div>
    )
  }

  const teacherName = student.teachers?.name || '—'

  return (
    <>
      <header className="px-4 py-3 flex items-center gap-3">
        <Link href={backHref} className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-[16px] font-bold truncate" style={{ color: '#00513c' }}>
            {student.name}
          </h1>
          <p className="text-[11px]" style={{ color: '#6f7974' }}>
            {slot ? `الساعة ${slot} · ` : ''}
            {student.code || '—'} · المعلم: {teacherName}
          </p>
        </div>
      </header>

      <main className="px-4 space-y-3 pb-8">
        {msg && (
          <p
            className="text-center text-[13px] font-bold rounded-xl py-2"
            style={{ background: msg.type === 'ok' ? '#e8f7f0' : '#ffdad6', color: msg.type === 'ok' ? '#176b52' : '#ba1a1a' }}
          >
            {msg.text}
          </p>
        )}

        <section className="card p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ color: '#176b52' }}>
              school
            </span>
            <h2 className="text-[14px] font-bold">حضور المعلم</h2>
          </div>
          <p className="text-[11px]" style={{ color: '#6f7974' }}>
            {teacherName}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Chip active={teacherPresent === 'حضر'} onClick={() => markTeacher('حضر')} disabled={pending}>
              حضر ✓
            </Chip>
            <Chip active={teacherPresent === 'غاب'} onClick={() => markTeacher('غاب')} tone="red" disabled={pending}>
              غاب ✕
            </Chip>
          </div>
          {todayStatus && (
            <p className="text-[11px]" style={{ color: '#6f7974' }}>
              حضور الطالب المسجّل النهاردة: {todayStatus}
            </p>
          )}
        </section>

        <form onSubmit={saveAll} className="card p-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined" style={{ color: '#176b52' }}>
              rate_review
            </span>
            <h2 className="text-[14px] font-bold">تقييم الحصة</h2>
          </div>

          <div>
            <label className="text-[11px] font-bold block mb-1">تاريخ الحصة</label>
            <ArabicDateField value={sessionDate} onChange={setSessionDate} />
          </div>

          <SessionEvalFields values={values} onChange={setValues} disabled={pending} />

          <MissingList items={missing} />

          <button type="submit" disabled={pending || !student.teacher_id} className="btn-primary w-full py-3.5 text-[14px]">
            {pending ? 'جاري الحفظ...' : 'حفظ تقييم الحلقة'}
          </button>
          <p className="text-[10px] text-center" style={{ color: '#6f7974' }}>
            التقييم بيتسجّل ويظهر للإدارة والمعلم · ومش بيسجّل حصة
          </p>
        </form>

        <Link href={`/admin/students/${student.id}`} className="block text-center text-[12px] font-bold py-2" style={{ color: '#176b52' }}>
          فتح ملف الطالب الكامل
        </Link>
      </main>
    </>
  )
}

export default function SessionDesk({ backHref = '/admin/today' }: { backHref?: string }) {
  return (
    <div className="min-h-dvh max-w-lg mx-auto pb-24" style={{ background: '#eefdf6' }}>
      <Suspense
        fallback={
          <p className="text-center py-10" style={{ color: '#6f7974' }}>
            جاري التحميل...
          </p>
        }
      >
        <SessionDeskInner backHref={backHref} />
      </Suspense>
    </div>
  )
}
