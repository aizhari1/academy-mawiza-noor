'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { serviceClient } from '@/lib/supabase/service'
import { currentMonthKey } from '@/lib/dues'
import { CAMERA_STATES } from '@/lib/camera'

async function actor() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: p } = await supabase.from('profiles').select('role, full_name').eq('id', user.id).maybeSingle()
  const role = String(p?.role || '')
  if (!['admin', 'supervisor'].includes(role)) return null
  return { user, role, name: p?.full_name || role }
}

const num1to5 = (v: FormDataEntryValue | null) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) && n >= 1 && n <= 5 ? n : null
}

/**
 * حفظ تقييم الحصة.
 * الحقول العشرة كلها مطلوبة زي شاشة موعظة ونور: حضور الطالب · الكاميرا · التفاعل ·
 * أداء الحصة · جودة الصوت · الحفظ · التجويد · المراجعة · الواجب، والملاحظة اختيارية.
 * التقييم مش بيكتب حضور ومش بيسجّل حصة — الحصة بتتسجل من شاشة الحضور.
 */
export async function saveSessionTeacherEval(formData: FormData) {
  try {
    const a = await actor()
    if (!a) return { error: 'للإدارة والإشراف فقط' }

    const teacherId = String(formData.get('teacher_id') || '').trim()
    const studentId = String(formData.get('student_id') || '').trim() || null
    const sessionDate = String(formData.get('session_date') || '').trim()
    const attendanceId = String(formData.get('attendance_id') || '').trim() || null
    const camera = String(formData.get('camera') || '').trim()
    const presence = String(formData.get('presence') || '').trim()
    const interaction = num1to5(formData.get('interaction'))
    const performance = num1to5(formData.get('performance'))
    const quality = num1to5(formData.get('quality'))
    const memorization = num1to5(formData.get('memorization'))
    const tajweed = num1to5(formData.get('tajweed'))
    const review = num1to5(formData.get('review'))
    const homework = num1to5(formData.get('homework'))
    const notes = String(formData.get('notes') || '').trim() || null

    const missing: string[] = []
    if (!teacherId) missing.push('المعلم')
    if (!sessionDate) missing.push('تاريخ الحصة')
    if (!presence) missing.push('حضور الطالب')
    if (!(CAMERA_STATES as readonly string[]).includes(camera)) missing.push('الكاميرا')
    if (!interaction) missing.push('التفاعل')
    if (!performance) missing.push('أداء الحصة')
    if (!quality) missing.push('جودة الصوت')
    if (!memorization) missing.push('الحفظ')
    if (!tajweed) missing.push('التجويد')
    if (!review) missing.push('المراجعة')
    if (!homework) missing.push('الواجب')
    if (missing.length) return { error: `ناقص: ${missing.join(' · ')}`, missing }

    let sb: any
    try {
      sb = serviceClient()
    } catch {
      sb = await createClient()
    }

    const { data: teacher } = await sb.from('teachers').select('id, name').eq('id', teacherId).maybeSingle()
    if (!teacher) return { error: 'المعلم غير موجود' }

    let studentName: string | null = null
    if (studentId) {
      const { data: st } = await sb.from('students').select('name').eq('id', studentId).maybeSingle()
      studentName = st?.name || null
    }

    // الدرجة زي أشبال: متوسط الأداء والجودة
    const avg = Math.round(((performance! + quality!) / 2) * 10) / 10

    const { error } = await sb.from('activity_log').insert({
      actor_id: a.user.id,
      action: 'session_teacher_eval',
      entity_type: 'teacher',
      entity_id: teacherId,
      details: {
        teacher_name: teacher.name,
        teacher_id: teacherId,
        student_id: studentId,
        student_name: studentName,
        session_date: sessionDate,
        attendance_id: attendanceId,
        presence,
        teacher_presence: String(formData.get('teacher_presence') || '') || null,
        camera,
        interaction,
        performance,
        quality,
        // عمل الطالب بأرقامه، مش نص جوه الملاحظة
        student_work: { memorization, tajweed, review, homework },
        score: avg,
        notes,
        evaluator_role: a.role,
        evaluator_name: a.name,
        month: currentMonthKey(),
      },
    })
    if (error) return { error: error.message }

    revalidatePath('/admin/session-eval')
    revalidatePath('/admin/session-desk')
    revalidatePath('/admin/teacher-eval')
    revalidatePath('/admin/evaluations')
    revalidatePath('/admin/cumulative')
    revalidatePath('/supervisor')
    return {
      success: true,
      message: `تم تقييم حصة ${teacher.name} · كاميرا ${camera} · أداء ${performance} · جودة ${quality} · تفاعل ${interaction}`,
    }
  } catch (e: any) {
    return { error: e?.message || 'خطأ غير متوقع' }
  }
}
