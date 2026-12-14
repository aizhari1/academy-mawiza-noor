import { redirect } from 'next/navigation'

/**
 * المشرف بيستخدم نفس شاشة المكتب (/admin/session-desk) — مش نسخة تانية،
 * عشان ما يبقاش فيه مكانين بيتغيروا فيهم نفس الحاجة.
 */
export default function SupervisorSessionDeskPage() {
  redirect('/admin/session-desk')
}
