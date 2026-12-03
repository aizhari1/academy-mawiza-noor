'use server'

import { createClient } from '@/lib/supabase/server'
import { requireStaff } from '@/lib/auth-guards'
import { revalidatePath } from 'next/cache'

/** تسجيل مصروف يدوي في الصندوق — بيتخزن في activity_log بنفس شكل باقي المصروفات (finance_expense) */
export async function recordCashboxEntry(formData: FormData) {
  const guard = await requireStaff()
  if (!guard.ok) return { error: guard.error }
  if (guard.role !== 'admin') return { error: 'غير مصرح' }

  const type = String(formData.get('type') || 'expense')
  const amount = Number(formData.get('amount'))
  const note = String(formData.get('note') || '').trim()
  const month = String(formData.get('month') || '')

  if (!Number.isFinite(amount) || amount <= 0) return { error: 'أدخل مبلغاً صحيحاً' }
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: 'اختر الشهر' }
  if (type !== 'expense') {
    return { error: 'الإيرادات بتتحسب تلقائيًا من الدفعات — سجّل الدفعة من صفحة الدفعات' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('activity_log').insert({
    actor_id: guard.userId,
    action: 'finance_expense',
    entity_type: 'finance',
    details: {
      amount,
      category: 'أخرى',
      description: note || 'مصروف يدوي',
      month,
      entry_type: 'مصروف',
    },
  })
  if (error) return { error: error.message }

  revalidatePath('/admin/cashbox')
  revalidatePath('/admin/monthly')
  return { success: true }
}
