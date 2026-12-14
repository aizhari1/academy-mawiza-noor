'use client'

/**
 * حقل تاريخ عربي: يوم · شهر · سنة بدل mm/dd/yyyy
 * بيطلّع نفس القيمة YYYY-MM-DD اللي <input type="date"> بيطلّعها،
 * فالسيرفر مش بيتغير.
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

function parts(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((value || '').slice(0, 10))
  if (!m) return { y: '', m: '', d: '' }
  return { y: m[1], m: String(Number(m[2])), d: String(Number(m[3])) }
}

function daysInMonth(year: string, month: string) {
  if (!year || !month) return 31
  return new Date(Number(year), Number(month), 0).getDate()
}

export function ArabicDateField({
  value,
  onChange,
  name,
  yearsBack = 6,
  yearsForward = 2,
  disabled,
}: {
  value: string
  onChange: (iso: string) => void
  name?: string
  yearsBack?: number
  yearsForward?: number
  disabled?: boolean
}) {
  const { y, m, d } = parts(value)
  const thisYear = new Date().getFullYear()
  const years: number[] = []
  for (let year = thisYear - yearsBack; year <= thisYear + yearsForward; year++) years.push(year)

  function emit(nextY: string, nextM: string, nextD: string) {
    if (!nextY || !nextM || !nextD) {
      // لو أي جزء ناقص منخزّنش تاريخ ناقص
      onChange('')
      return
    }
    const max = daysInMonth(nextY, nextM)
    const day = Math.min(Number(nextD), max)
    onChange(`${nextY}-${String(Number(nextM)).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
  }

  const selectClass = 'flex-1 rounded-xl px-2 py-2 text-[13px] bg-white'

  return (
    <div className="flex items-center gap-1.5" dir="rtl">
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <select
        aria-label="اليوم"
        className={selectClass}
        style={{ border: '1px solid #cde8dc' }}
        disabled={disabled}
        value={d}
        onChange={(e) => emit(y || String(thisYear), m || '1', e.target.value)}
      >
        <option value="">اليوم</option>
        {Array.from({ length: daysInMonth(y, m) }, (_, i) => i + 1).map((day) => (
          <option key={day} value={day}>
            {day}
          </option>
        ))}
      </select>
      <select
        aria-label="الشهر"
        className={selectClass}
        style={{ border: '1px solid #cde8dc' }}
        disabled={disabled}
        value={m}
        onChange={(e) => emit(y || String(thisYear), e.target.value, d || '1')}
      >
        <option value="">الشهر</option>
        {AR_MONTHS.map((label, i) => (
          <option key={label} value={i + 1}>
            {label}
          </option>
        ))}
      </select>
      <select
        aria-label="السنة"
        className={selectClass}
        style={{ border: '1px solid #cde8dc' }}
        disabled={disabled}
        value={y}
        onChange={(e) => emit(e.target.value, m || '1', d || '1')}
      >
        <option value="">السنة</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  )
}
