import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { serviceClient } from '@/lib/supabase/service'
import { ScaledCertificate } from '@/components/certificate/CertificateView'
import PrintButton from './PrintButton'
import { fmtArabicDate, type CertificateData, type Gender, type TemplateKey } from '@/lib/certificates'

export const dynamic = 'force-dynamic'

async function load(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null
  const { data } = await serviceClient()
    .from('certificates')
    .select('id, student_name, teacher_name, gender, template, title, memorized, progress, message, issue_date, signer')
    .eq('id', id)
    .maybeSingle()
  return data as any
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const c = await load(id)
  if (!c) return { title: 'شهادة غير موجودة' }
  return { title: `${c.title || 'شهادة تقدير'} — ${c.student_name}` }
}

export default async function PublicCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = await load(id)
  if (!c) notFound()

  const data: CertificateData = {
    template: (c.template || 'mawiza_green') as TemplateKey,
    gender: (c.gender || 'male') as Gender,
    title: c.title || 'شهادة تقدير',
    studentName: c.student_name || '',
    teacherName: c.teacher_name || '',
    memorized: c.memorized || '',
    progress: c.progress || '',
    message: c.message || '',
    issueDate: c.issue_date || '',
    signer: c.signer || '',
  }

  return (
    <main className="min-h-dvh bg-[#eefdf6] flex flex-col items-center gap-4 p-4">
      <div className="w-full max-w-lg flex items-center justify-between pt-12 print:hidden">
        <p className="text-[12px]" style={{ color: '#6f7974' }}>
          {fmtArabicDate(data.issueDate)}
        </p>
        <PrintButton />
      </div>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-sm">
        <ScaledCertificate data={data} maxWidth={390} />
      </div>
      <p className="text-[11px] print:hidden" style={{ color: '#6f7974' }}>
        رابط الشهادة يفتح لأي حد عنده الرابط.
      </p>
    </main>
  )
}
