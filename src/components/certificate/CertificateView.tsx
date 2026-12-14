'use client'

import { ART, BRAND, TEMPLATE_PALETTE, fmtArabicDate, subtitleFor, type CertificateData } from '@/lib/certificates'

/**
 * الشهادة نفسها. الرسم بييجي من ART في lib/certificates:
 * لو فيه صورة للقالب أو للختم بتتعرض، وإلا بنرسم الإطار والختم بالـCSS.
 */
export function Certificate({ data }: { data: CertificateData }) {
  const p = TEMPLATE_PALETTE[data.template] || TEMPLATE_PALETTE.mawiza_green
  const frame = ART.frames[data.template]
  const seal = ART.seal
  const date = fmtArabicDate(data.issueDate)

  return (
    <div
      style={{
        width: 700,
        minHeight: 495,
        background: p.bg,
        color: p.ink,
        border: `10px solid ${p.gold}`,
        outline: `2px solid ${p.ink}`,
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
        <div style={{ width: 90, height: 3, background: p.gold, margin: '8px auto 14px', borderRadius: 2 }} />

        <p style={{ fontSize: 12, opacity: 0.75 }}>{subtitleFor(data.gender)}</p>
        <p style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{data.studentName || '—'}</p>

        {data.memorized ? <p style={{ fontSize: 13, marginTop: 8 }}>حفظ: {data.memorized}</p> : null}
        {data.progress ? <p style={{ fontSize: 12, marginTop: 4, opacity: 0.8 }}>{data.progress}</p> : null}
        {data.message ? (
          <p style={{ fontSize: 12.5, lineHeight: 1.9, marginTop: 12, maxWidth: 560, marginInline: 'auto' }}>{data.message}</p>
        ) : null}

        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 18 }}>
          <div style={{ textAlign: 'start', fontSize: 11.5 }}>
            {data.teacherName ? <p style={{ fontWeight: 700 }}>المعلم: {data.teacherName}</p> : null}
            {data.signer ? <p style={{ fontWeight: 700, marginTop: 6 }}>{data.signer}</p> : null}
            {date ? <p style={{ opacity: 0.75, marginTop: 2 }}>{date}</p> : null}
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
                border: `2px solid ${p.gold}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 9,
                lineHeight: 1.25,
                textAlign: 'center',
                color: p.ink,
                opacity: 0.85,
                padding: 4,
                boxSizing: 'border-box',
              }}
            >
              {BRAND}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** الشهادة بمقاس يتسع للشاشة — بنقلّصها بمعامل ثابت بدل ما نغيّر التصميم */
export function ScaledCertificate({ data, width = 390 }: { data: CertificateData; width?: number }) {
  const scale = Math.min(1, (width - 32) / 700)
  return (
    <div style={{ width: '100%', overflow: 'hidden', height: 495 * scale }}>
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
