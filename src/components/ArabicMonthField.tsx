'use client'

/**
 * حقل شهر عربي: «ديسمبر 2026» بدل 2026-12، بيطلّع نفس القيمة YYYY-MM
 * اللي <input type="month"> بيطلّعها، فالسيرفر مش بيتغير.
 */
const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]

function label(value: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(value || '')
  if (!m) return value || ''
  return `${AR_MONTHS[Number(m[2]) - 1] || m[2]} ${m[1]}`
}

function options(monthsBack: number, monthsForward: number) {
  const out: { value: string; label: string }[] = []
  const now = new Date()
  for (let i = monthsForward; i >= -monthsBack; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ value, label: label(value) })
  }
  // لو القيمة الحالية أقدم من القائمة، ضيفها عشان ما تختفيش
  return out
}

export function ArabicMonthField({
  value,
  onChange,
  monthsBack = 11,
  monthsForward = 1,
  disabled,
}: {
  value: string
  onChange: (ym: string) => void
  monthsBack?: number
  monthsForward?: number
  disabled?: boolean
}) {
  const list = options(monthsBack, monthsForward)
  const has = list.some((o) => o.value === value)
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      dir="rtl"
      className="w-full rounded-xl border px-3 py-2 text-[13px] bg-white"
      style={{ borderColor: '#e5efe8' }}
    >
      {!has && value ? <option value={value}>{label(value)}</option> : null}
      {list.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

export { label as arabicMonthLabel }
