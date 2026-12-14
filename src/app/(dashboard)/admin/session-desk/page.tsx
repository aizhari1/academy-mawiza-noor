import SessionDesk from '@/components/SessionDesk'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export default async function AdminSessionDeskPage() {
  // المشرف مالوش /admin/today، فزرار الرجوع بيرجّعه لصفحته هو بدل ما يترمي برة
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  let role = ''
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    role = String(profile?.role || '')
  }
  return <SessionDesk backHref={role === 'supervisor' ? '/supervisor' : '/admin/today'} />
}
