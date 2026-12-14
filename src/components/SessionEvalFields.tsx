'use client'

import { CAMERA_STATES, type CameraState } from '@/lib/camera'

export const PERF_LABELS = ['ضعيف', 'مقبول', 'جيد', 'ممتاز', 'متميز']
export const PRESENCE_STATES = ['حاضر', 'متأخر', 'غائب'] as const
export type Presence = (typeof PRESENCE_STATES)[number]

export type StudentWork = {
  memorization: number
  tajweed: number
  review: number
  homework: number
}

export type SessionEvalValues = {
  presence: Presence | null
  camera: CameraState | null
  interaction: number | null
  performance: number | null
  quality: number | null
  work: StudentWork
  notes: string
}

export const EMPTY_EVAL: SessionEvalValues = {
  presence: null,
  camera: null,
  interaction: null,
  performance: null,
  quality: null,
  work: { memorization: 0, tajweed: 0, review: 0, homework: 0 },
  notes: '',
}

/** الحقول المطلوبة زي شاشة موعظة ونور: عشرة + ملاحظة اختيارية */
export function missingFields(v: SessionEvalValues): string[] {
  const out: string[] = []
  if (!v.presence) out.push('حضور الطالب')
  if (!v.camera) out.push('الكاميرا')
  if (!v.interaction) out.push('التفاعل')
  if (!v.performance) out.push('أداء الحصة')
  if (!v.quality) out.push('جودة الصوت')
  if (!v.work.memorization) out.push('الحفظ')
  if (!v.work.tajweed) out.push('التجويد')
  if (!v.work.review) out.push('المراجعة')
  if (!v.work.homework) out.push('الواجب')
  return out
}

export function Chip({
  active,
  onClick,
  children,
  tone = 'green',
  disabled,
}: {
  active?: boolean
  onClick: () => void
  children: React.ReactNode
  tone?: 'green' | 'red' | 'amber'
  disabled?: boolean
}) {
  const colors =
    tone === 'red'
      ? { onBg: '#ffdad6', onBorder: '#f5b8b2', onText: '#ba1a1a' }
      : tone === 'amber'
        ? { onBg: '#fff4d6', onBorder: '#e8c96a', onText: '#755b1b' }
        : { onBg: '#e8f7f0', onBorder: '#a8d5c4', onText: '#176b52' }
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-xl px-3 py-2.5 text-[13px] font-bold border transition-colors"
      style={{
        background: active ? colors.onBg : '#fff',
        borderColor: active ? colors.onBorder : '#e5efe8',
        color: active ? colors.onText : '#3f4944',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  )
}

function Score({
  label,
  value,
  onPick,
  disabled,
  labels,
}: {
  label: string
  value: number | null
  onPick: (n: number) => void
  disabled?: boolean
  labels?: string[]
}) {
  return (
    <div>
      <p className="text-[12px] font-bold mb-1.5">{label}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip key={n} active={value === n} onClick={() => onPick(n)} disabled={disabled}>
            {labels ? labels[n - 1] : n}
          </Chip>
        ))}
      </div>
    </div>
  )
}

/**
 * حقول تقييم الحصة كما هي في موعظة ونور: حضور الطالب · الكاميرا · التفاعل ·
 * أداء الحصة · جودة الصوت · عمل الطالب (الحفظ/التجويد/المراجعة/الواجب) · ملاحظة.
 * مشترك بين المكتب القديم وشاشة تقييم الحصة، عشان ما يبقاش فيه نسختين يتفرقوا.
 */
export default function SessionEvalFields({
  values,
  onChange,
  disabled,
}: {
  values: SessionEvalValues
  onChange: (next: SessionEvalValues) => void
  disabled?: boolean
}) {
  const set = <K extends keyof SessionEvalValues>(k: K, v: SessionEvalValues[K]) => onChange({ ...values, [k]: v })
  const setWork = <K extends keyof StudentWork>(k: K, v: number) => onChange({ ...values, work: { ...values.work, [k]: v } })

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[12px] font-bold mb-1.5">حضور الطالب</p>
        <div className="grid grid-cols-3 gap-1.5">
          {PRESENCE_STATES.map((s) => (
            <Chip
              key={s}
              active={values.presence === s}
              onClick={() => set('presence', s)}
              tone={s === 'غائب' ? 'red' : s === 'متأخر' ? 'amber' : 'green'}
              disabled={disabled}
            >
              {s}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="text-[12px] font-bold mb-1.5">الكاميرا</p>
        <div className="grid grid-cols-2 gap-2">
          {CAMERA_STATES.map((c) => (
            <Chip
              key={c}
              active={values.camera === c}
              onClick={() => set('camera', c)}
              tone={c === 'مغلقة' ? 'red' : c === 'فتحت متأخر' || c === 'جزئي' ? 'amber' : 'green'}
              disabled={disabled}
            >
              {c}
            </Chip>
          ))}
        </div>
      </div>

      <Score label="التفاعل مع الطالب" value={values.interaction} onPick={(n) => set('interaction', n)} disabled={disabled} labels={PERF_LABELS} />
      <Score label="أداء الحصة" value={values.performance} onPick={(n) => set('performance', n)} disabled={disabled} />
      <Score label="جودة الصوت / الاتصال" value={values.quality} onPick={(n) => set('quality', n)} disabled={disabled} />

      <div className="pt-2" style={{ borderTop: '1px solid #e3efe8' }}>
        <p className="text-[12px] font-bold">عمل الطالب</p>
        <p className="text-[11px] mb-2" style={{ color: '#6f7974' }}>
          الأربعة دول بيدخلوا في درجة الحصة مع الأداء والجودة
        </p>
        <div className="space-y-3">
          <Score label="الحفظ" value={values.work.memorization || null} onPick={(n) => setWork('memorization', n)} disabled={disabled} />
          <Score label="التجويد" value={values.work.tajweed || null} onPick={(n) => setWork('tajweed', n)} disabled={disabled} />
          <Score label="المراجعة" value={values.work.review || null} onPick={(n) => setWork('review', n)} disabled={disabled} />
          <Score label="الواجب" value={values.work.homework || null} onPick={(n) => setWork('homework', n)} disabled={disabled} />
        </div>
      </div>

      <textarea
        value={values.notes}
        onChange={(e) => set('notes', e.target.value)}
        className="input w-full"
        rows={2}
        placeholder="ملاحظة سريعة (اختياري)"
        disabled={disabled}
      />
    </div>
  )
}
