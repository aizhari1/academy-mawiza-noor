import SessionDesk from '@/components/SessionDesk'

export const dynamic = 'force-dynamic'

export default function AdminSessionDeskPage() {
  return <SessionDesk backHref="/admin/today" />
}
