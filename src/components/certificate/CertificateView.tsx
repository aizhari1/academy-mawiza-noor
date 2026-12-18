'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ART, BRAND, TEMPLATE_PALETTE, fmtArabicDate, subtitleFor, type CertificateData } from '@/lib/certificates'

/**
 * الشهادة نفسها. الرسم بييجي من ART في lib/certificates:
 * لو فيه صورة للقالب أو للختم بتتعرض، وإلا بنرسم الإطار والختم بالـCSS.
 *
 * قواعد التوزيع (زي أشبال):
 * - الاسم على السطر المنقّط بخط واضح.
 * - المحفوظ والتقدّم في شريط واضح، كل واحد في خانة بعنوانه.
 * - اسم المعلّم فوق سطر التوقيع، ولقبه «المعلّم» تحته مع السطر نفسه.
 * - اسم الموقّع والتاريخ على نفس السطر في الجهة التانية.
 *
 * الألوان بتتمرر كمتغيرات CSS (--cert-*) مش قيم مباشرة، عشان الوضع الليلي
 * ميعملش عليها remap: الشهادة لازم تطلع بنفس ألوانها المطبوعة في أي ثيم.
 */
export function Certificate({ data }: { data: CertificateData }) {
  const p = TEMPLATE_PALETTE[data.template] || TEMPLATE_PALETTE.mawiza_green
  const frame = ART.frames[data.template]
  const seal = ART.seal
  const date = fmtArabicDate(data.issueDate)
  const bands = ([
    ['المحفوظ', data.memorized],
    ['التقدّم', data.progress],
  ] as const).filter(([, v]) => (v || '').trim())

  const vars = {
    '--cert-bg': p.bg,
    '--cert-ink': p.ink,
    '--cert-gold': p.gold,
    '--cert-soft': p.soft,
  } as CSSProperties

  return (
    <div
      style={{
        ...vars,
        width: 700,
        minHeight: 495,
        background: 'var(--cert-bg)',
        color: 'var(--cert-ink)',
        border: '10px solid var(--cert-gold)',
        outline: '2px solid var(--cert-ink)',
        outlineOffset: -18,
        borderRadius: 6,
        padding: '26px 34px',
        position: 'relative',
        boxSizing: 'border-box',
        backgroundImage: frame ? `url(${frame})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        fontFamily: 'inherit',
      }}
    >
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.4 }}>{BRAND}</p>
        </div>

        <h2 style={{ fontSize: 30, fontWeight: 800, marginTop: 10 }}>{data.title || 'شهادة تقدير'}</h2>
        <div style={{ width: 90, height: 3, background: 'var(--cert-gold)', margin: '8px auto 14px', borderRadius: 2 }} />

        <p style={{ fontSize: 12, opacity: 0.75 }}>{subtitleFor(data.gender)}</p>

        {/* الاسم على السطر المنقّط — بخط واضح ومكان ثابت */}
        <div style={{ marginTop: 4 }}>
          <p style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.25 }}>{data.studentName || '—'}</p>
          <div
            style={{
              width: 340,
              maxWidth: '80%',
              margin: '6px auto 0',
              borderBottom: '2px dotted var(--cert-gold)',
            }}
          />
        </div>

        {bands.length > 0 && (
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 14 }}>
            {bands.map(([label, value]) => (
              <div
                key={label}
                style={{
                  flex: 1,
                  maxWidth: 260,
                  background: 'var(--cert-soft)',
                  border: '1.5px solid var(--cert-gold)',
                  borderRadius: 10,
                  padding: '7px 12px',
                }}
              >
                <p style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>{label}</p>
                <p style={{ fontSize: 14, fontWeight: 700, marginTop: 1 }}>{value}</p>
              </div>
            ))}
          </div>
        )}

        {data.message ? (
          <p style={{ fontSize: 12.5, lineHeight: 1.9, marginTop: 12, maxWidth: 560, marginInline: 'auto' }}>{data.message}</p>
        ) : null}

        {/* التوقيعات: المعلم | الختم | الإدارة والتاريخ */}
        <div
          style={{
            marginTop: 'auto',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 10,
            paddingTop: 18,
          }}
        >
          <div style={{ width: 170, textAlign: 'center' }}>
            <p style={{ fontSize: 13, fontWeight: 700, minHeight: 18 }}>{data.teacherName || ''}</p>
            <div style={{ height: 1.5, background: 'var(--cert-gold)', margin: '5px 8px' }} />
            <p style={{ fontSize: 11, opacity: 0.8 }}>المعلّم</p>
          </div>

          {seal ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={seal} alt="" style={{ width: 74, height: 74 }} />
          ) : (
            <div
              style={{
                width: 74,
                height: 74,
                borderRadius: '50%',
                border: '2px solid var(--cert-gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 9,
                lineHeight: 1.25,
                textAlign: 'center',
                opacity: 0.85,
                padding: 4,
                boxSizing: 'border-box',
              }}
            >
              {BRAND}
            </div>
          )}

          <div style={{ width: 170, textAlign: 'center' }}>
            <p style={{ fontSize: 13, fontWeight: 700, minHeight: 18 }}>{data.signer || ''}</p>
            <div style={{ height: 1.5, background: 'var(--cert-gold)', margin: '5px 8px' }} />
            <p style={{ fontSize: 11, opacity: 0.8 }}>{date ? `التاريخ: ${date}` : 'الإدارة'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** الشهادة بمقاس يتسع للشاشة — بنقيس عرض الحاوية ونقلّص، مش رقم ثابت */
export function ScaledCertificate({ data, maxWidth }: { data: CertificateData; maxWidth?: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.45)
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const calc = () => setScale(Math.min(maxWidth ?? Infinity, el.clientWidth || 358) / 700)
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(el)
    return () => ro.disconnect()
  }, [maxWidth])
  return (
    <div ref={wrap} style={{ width: '100%', overflow: 'hidden', height: 495 * scale }}>
      <div style={{ width: 700 * scale, height: 495 * scale, marginInline: 'auto', position: 'relative' }}>
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top right',
            width: 700,
            height: 495,
            position: 'absolute',
            top: 0,
            right: 0,
          }}
        >
          <Certificate data={data} />
        </div>
      </div>
    </div>
  )
}
