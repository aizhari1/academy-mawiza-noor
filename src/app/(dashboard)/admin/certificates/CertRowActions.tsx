'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCertificate, markCertificateSent } from '@/app/actions/certificates'
import { whatsappMessage, type Gender } from '@/lib/certificates'

export default function CertRowActions({
  id,
  name,
  gender,
  phone,
  isAdmin,
}: {
  id: string
  name: string
  gender: Gender
  phone: string | null
  isAdmin: boolean
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState('')
  const url = typeof window !== 'undefined' ? `${window.location.origin}/certificate/${id}` : ''

  function send() {
    start(async () => {
      const text = encodeURIComponent(whatsappMessage({ studentName: name, gender, url }))
      const base = phone ? `https://wa.me/${String(phone).replace(/\D/g, '')}` : 'https://wa.me/'
      window.open(`${base}?text=${text}`, '_blank', 'noopener')
      const r: any = await markCertificateSent(id)
      if (r?.error) setMsg(r.error)
      else router.refresh()
    })
  }

  function remove() {
    if (!confirm(`حذف شهادة ${name}؟`)) return
    start(async () => {
      const r: any = await deleteCertificate(id)
      if (r?.error) setMsg(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="mt-2">
      <div className="flex gap-2">
        <a
          href={`/certificate/${id}`}
          target="_blank"
          rel="noreferrer"
          className="flex-1 text-center rounded-xl py-2 text-[12px] font-bold"
          style={{ background: 'var(--surface-low)', color: 'var(--text-strong)' }}
        >
          عرض / طباعة
        </a>
        <button
          type="button"
          onClick={send}
          disabled={pending}
          className="flex-1 rounded-xl py-2 text-[12px] font-bold"
          style={{ background: '#e6f7ec', color: '#128c3e' }}
        >
          إرسال واتساب
        </button>
        {isAdmin && (
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="rounded-xl px-3 py-2 text-[12px] font-bold"
            style={{ background: '#ffdad6', color: '#ba1a1a' }}
          >
            حذف
          </button>
        )}
      </div>
      {msg && (
        <p className="text-[11px] mt-1" style={{ color: '#ba1a1a' }}>
          {msg}
        </p>
      )}
    </div>
  )
}
