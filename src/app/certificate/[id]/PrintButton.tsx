'use client'

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl px-4 py-2 text-[12px] font-bold"
      style={{ background: '#fff4d6', color: '#755b1b' }}
    >
      طباعة / PDF
    </button>
  )
}
