'use client'

import { useState } from 'react'
import { whatsappMessage, type CertificateData } from '@/lib/certificates'

/** مشاركة الشهادة: رابط + واتساب + طباعة */
export default function ShareBar({
  data,
  certId,
  phone,
  showPrint = true,
}: {
  data: CertificateData
  certId: string
  phone?: string | null
  showPrint?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/certificate/${certId}` : `/certificate/${certId}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const wa = () => {
    const text = encodeURIComponent(whatsappMessage({ studentName: data.studentName, gender: data.gender, url }))
    const base = phone ? `https://wa.me/${String(phone).replace(/\D/g, '')}` : 'https://wa.me/'
    window.open(`${base}?text=${text}`, '_blank', 'noopener')
  }

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={copy} className="rounded-xl py-2.5 text-[13px] font-bold" style={{ background: 'var(--surface-low)', color: 'var(--text-strong)' }}>
          {copied ? 'تم نسخ الرابط ✓' : 'نسخ الرابط'}
        </button>
        <button type="button" onClick={wa} className="rounded-xl py-2.5 text-[13px] font-bold" style={{ background: '#e6f7ec', color: '#128c3e' }}>
          إرسال على واتساب
        </button>
      </div>
      {showPrint && (
        <button type="button" onClick={() => window.print()} className="w-full rounded-xl py-2.5 text-[13px] font-bold" style={{ background: 'var(--surface-low)', color: 'var(--text-strong)' }}>
          طباعة / PDF
        </button>
      )}
      <p className="text-[11px] text-center break-all" style={{ color: '#6f7974' }} dir="ltr">
        {url}
      </p>
    </div>
  )
}
