import StudentActionHub from '@/components/StudentActionHub'

export const dynamic = 'force-dynamic'

export default async function SupervisorStudentHubPage({
  searchParams,
}: {
  searchParams: Promise<{ student?: string }>
}) {
  const sp = await searchParams
  return <StudentActionHub role="supervisor" backHref="/supervisor" initialStudentId={sp?.student} />
}
