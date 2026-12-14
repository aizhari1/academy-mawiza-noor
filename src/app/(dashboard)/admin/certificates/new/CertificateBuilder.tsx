'use client'

import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { ScaledCertificate } from '@/components/certificate/CertificateView'
import ShareBar from '@/components/certificate/ShareBar'
import { createCertificate, getCertificateSuggestions } from '@/app/actions/certificates'
import {
  CATEGORIES,
  DEFAULT_SIGNER,
  DEFAULT_TITLE,
  TEMPLATES,
  defaultMessage,
  type CertCategory,
  type CertificateData,
  type Gender,
  type TemplateKey,
} from '@/lib/certificates'

type Stu = { id: string; code: string; name: string; phone: string | null; teacher: string }

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' })
const input = 'w-full rounded-xl border px-3 py-2.5 text-[13px] bg-white'
const bd = { borderColor: '#cde8dc' }

export default function CertificateBuilder({ students, initialStudentId }: { students: Stu[]; initialStudentId?: string }) {
  const [q, setQ] = useState('')
  const [stu, setStu] = useState<Stu | null>(null)
  const [d, setD] = useState<CertificateData>({
    template: 'mawiza_green',
    gender: 'male',
    title: DEFAULT_TITLE,
    studentName: '',
    teacherName: '',
    memorized: '',
    progress: '',
    message: defaultMessage('male'),
    issueDate: today(),
    signer: DEFAULT_SIGNER,
  })
  const [created, setCreated] = useState<{ id: string; data: CertificateData; phone: string | null } | null>(null)
  const [msg, setMsg] = useState('')
  const [cat, setCat] = useState<CertCategory>('official')
  const [pending, start] = useTransition()
  const msgIsDefault = useRef(true)
  const set = <K extends keyof CertificateData>(k: K, v: CertificateData[K]) => setD((x) => ({ ...x, [k]: v }))

  const matches = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return []
    return students.filter((s) => s.name.toLowerCase().includes(t) || String(s.code || '').toLowerCase().includes(t)).slice(0, 8)
  }, [q, students])

  function pickStudent(s: Stu) {
    setStu(s)
    setQ('')
    setD((x) => ({ ...x, studentName: s.name, teacherName: s.teacher }))
    start(async () => {
      const r: any = await getCertificateSuggestions(s.id)
      if (r?.ok) {
        setD((x) => ({
          ...x,
          teacherName: r.teacherName || x.teacherName,
          memorized: r.memorized || x.memorized,
          progress: r.progress || x.progress,
        }))
      }
    })
  }

  useEffect(() => {
    if (initialStudentId) {
      const s = students.find((x) => x.id === initialStudentId)
      if (s) pickStudent(s)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setGender(g: Gender) {
    setD((x) => ({ ...x, gender: g, message: msgIsDefault.current ? defaultMessage(g) : x.message }))
  }

  function submit() {
    setMsg('')
    if (!d.studentName.trim()) {
      setMsg('اختار الطالب أو اكتب اسمه')
      return
    }
    start(async () => {
      const r: any = await createCertificate({
        student_id: stu?.id || null,
        student_name: d.studentName,
        teacher_name: d.teacherName,
        gender: d.gender,
        template: d.template,
        title: d.title,
        memorized: d.memorized,
        progress: d.progress,
        message: d.message,
        issue_date: d.issueDate,
        signer: d.signer,
      })
      if (r?.error) {
        setMsg(r.error)
        return
      }
      setCreated({ id: r.id, data: { ...d }, phone: stu?.phone || null })
    })
  }

  if (created) {
    return (
      <div className="px-4 space-y-4">
        <div className="rounded-2xl overflow-hidden shadow bg-white">
          <ScaledCertificate data={created.data} />
        </div>
        <p className="text-center text-[13px] font-bold" style={{ color: '#176b52' }}>
          ✓ اتعملت الشهادة
        </p>
        <ShareBar data={created.data} certId={created.id} phone={created.phone} />
        <div className="flex gap-2">
          <Link
            href={`/certificate/${created.id}`}
            target="_blank"
            className="flex-1 text-center rounded-xl py-2.5 text-[13px] font-bold"
            style={{ background: '#fff4d6', color: '#755b1b' }}
          >
            فتح للطباعة / PDF
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null)
              setStu(null)
              msgIsDefault.current = true
              setD((x) => ({ ...x, studentName: '', teacherName: '', memorized: '', progress: '', message: defaultMessage(x.gender) }))
            }}
            className="flex-1 rounded-xl py-2.5 text-[13px] font-bold"
            style={{ background: '#e8f7f0', color: '#176b52' }}
          >
            شهادة جديدة
          </button>
        </div>
      </div>
    )
  }

  const list = TEMPLATES.filter((t) => t.category === cat)

  return (
    <div className="px-4 space-y-4">
      <div className="rounded-2xl overflow-hidden shadow bg-white">
        <ScaledCertificate data={d} />
      </div>

      <section className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
        <h2 className="text-[14px] font-bold">المكرَّم</h2>
        <input className={input} style={bd} placeholder="ابحث باسم الطالب أو كوده..." value={q} onChange={(e) => setQ(e.target.value)} />
        {matches.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => pickStudent(s)}
            className="w-full text-right rounded-xl px-3 py-2 text-[13px] bg-[#f4fbf7]"
          >
            {s.name} <span style={{ color: '#6f7974' }}>· {s.code || '—'}</span>
          </button>
        ))}
        <input
          className={input}
          style={bd}
          placeholder="اسم الطالب في الشهادة"
          value={d.studentName}
          onChange={(e) => set('studentName', e.target.value)}
        />
        <input
          className={input}
          style={bd}
          placeholder="اسم المعلم (اختياري)"
          value={d.teacherName}
          onChange={(e) => set('teacherName', e.target.value)}
        />
        <div className="flex gap-2">
          {(['male', 'female'] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGender(g)}
              className="flex-1 rounded-xl py-2 text-[13px] font-bold"
              style={{
                background: d.gender === g ? '#176b52' : '#fff',
                color: d.gender === g ? '#fff' : '#3f4944',
                border: '1px solid #cde8dc',
              }}
            >
              {g === 'male' ? 'طالب' : 'طالبة'}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
        <h2 className="text-[14px] font-bold">القالب</h2>
        <div className="flex gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCat(c.key)}
              className="flex-1 rounded-xl py-1.5 text-[12px] font-bold"
              style={{
                background: cat === c.key ? '#00513c' : '#f4fbf7',
                color: cat === c.key ? '#fff' : '#3f4944',
              }}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {list.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => set('template', t.key as TemplateKey)}
              className="rounded-xl p-2 text-right"
              style={{
                background: d.template === t.key ? '#e8f7f0' : '#fff',
                border: `1px solid ${d.template === t.key ? '#176b52' : '#cde8dc'}`,
              }}
            >
              <p className="text-[12px] font-bold">{t.name}</p>
              <p className="text-[10px]" style={{ color: '#6f7974' }}>
                {t.desc}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
        <h2 className="text-[14px] font-bold">التفاصيل</h2>
        <input className={input} style={bd} placeholder="عنوان الشهادة" value={d.title} onChange={(e) => set('title', e.target.value)} />
        <input
          className={input}
          style={bd}
          placeholder="ما تم حفظه (اختياري)"
          value={d.memorized}
          onChange={(e) => set('memorized', e.target.value)}
        />
        <input
          className={input}
          style={bd}
          placeholder="سطر التقدم (اختياري)"
          value={d.progress}
          onChange={(e) => set('progress', e.target.value)}
        />
        <textarea
          className={input}
          style={bd}
          rows={3}
          placeholder="نص الشهادة"
          value={d.message}
          onChange={(e) => {
            msgIsDefault.current = false
            set('message', e.target.value)
          }}
        />
        <input
          className={input}
          style={bd}
          type="date"
          value={d.issueDate}
          onChange={(e) => set('issueDate', e.target.value)}
        />
        <input
          className={input}
          style={bd}
          placeholder="اسم الموقّع (اختياري — لو فاضي مش بيظهر)"
          value={d.signer}
          onChange={(e) => set('signer', e.target.value)}
        />
      </section>

      {msg && (
        <p className="text-[13px] font-bold text-center" style={{ color: '#ba1a1a' }}>
          {msg}
        </p>
      )}

      <button type="button" onClick={submit} disabled={pending} className="btn-primary w-full py-3">
        {pending ? 'جاري الحفظ...' : 'حفظ الشهادة وإصدار الرابط'}
      </button>
    </div>
  )
}
