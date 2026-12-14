'use server'

import { requireAdmin } from '@/lib/courses'
import { serviceClient } from '@/lib/supabase/service'
import { revalidatePath } from 'next/cache'
import { currentMonthKey } from '@/lib/dues'

/**
 * تقييم الإدارة لمعلم أو مشرف.
 * المعايير هي اللي موعظة ونور بتسجلها فعلاً: الالتزام · جودة التسميع · التواصل مع الأولياء.
 * الدرجة = متوسط المعايير، والتفاصيل بتتخزن في activity_log.details بنفس الشكل اللي
 * الشاشات القديمة بتقرأه، عشان السجل القديم والجديد يظهروا مع بعض.
 */
export async function saveAdminEval(input: {
  kind: 'teacher' | 'supervisor'
  targetId: string
  commitment: number
  quality: number
  communication: number
  notes: string
}) {
  const auth = await requireAdmin()
  if (!auth.ok) return { error: auth.error || 'للإدارة فقط' }
  if (!input.targetId) return { error: 'اختر الشخص' }
  const clamp = (n: number) => Math.min(5, Math.max(1, Number(n) || 0))
  const criteria = {
    commitment: clamp(input.commitment),
    quality: clamp(input.quality),
    communication: clamp(input.communication),
  }
  const score = Math.round(((criteria.commitment + criteria.quality + criteria.communication) / 3) * 10) / 10
  const sb = serviceClient()
  let name = ''
  if (input.kind === 'teacher') {
    const { data } = await sb.from('teachers').select('name').eq('id', input.targetId).maybeSingle()
    name = data?.name || ''
  } else {
    const { data } = await sb.from('profiles').select('full_name').eq('id', input.targetId).maybeSingle()
    name = data?.full_name || ''
  }
  const { error } = await sb.from('activity_log').insert({
    actor_id: auth.userId,
    action: input.kind === 'teacher' ? 'admin_teacher_eval' : 'admin_supervisor_eval',
    entity_type: input.kind,
    entity_id: input.targetId,
    details: {
      [input.kind === 'teacher' ? 'teacher_name' : 'supervisor_name']: name,
      score,
      points: score,
      criteria,
      notes: input.notes?.trim() || null,
      month: currentMonthKey(),
    },
  })
  if (error) return { error: error.message }
  revalidatePath('/admin/teacher-eval')
  revalidatePath('/admin/evaluations')
  revalidatePath('/admin/cumulative')
  return { success: true }
}
