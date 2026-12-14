import { redirect } from 'next/navigation'
import SessionDesk from '@/components/SessionDesk'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function AdminSessionDeskPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  let role = ''
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    role = String(profile?.role || '')
  }

  // المشرف بيدخل المكتب من قائمة اليوم: لو فتح المكتب من غير طالب، نرجّعه لقائمة اليوم
  // بدل ما يقف قدام شاشة فاضية.
  const sp = await searchParams
  if (role === 'supervisor' && !sp?.student) redirect('/admin/today')

  // دلوقتي المشرف بيوصل /admin/today، فزرار الرجوع واحد للاتنين
  return <SessionDesk backHref="/admin/today" />
}
