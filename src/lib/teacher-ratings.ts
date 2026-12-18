/**
 * مصدر واحد لتقييمات المعلم. أي شاشة بتعرض تقييم معلم بتقرأ من هنا،
 * عشان الإدارة والمعلم يشوفوا نفس الأرقام بالظبط.
 *
 * التقييم بيتسجّل في activity_log، وكل نوع تقييم ليه action مختلف:
 *   session_teacher_eval = تقييم حصة (إشراف أو إدارة): كاميرا · أداء · جودة · تفاعل
 *   admin_teacher_eval   = تقييم الإدارة بالمعايير: التزام · جودة التسميع · التواصل
 *   supervisor_eval      = نقاط إشراف (رقم واحد + ملاحظة)
 *   parent_evaluation    = تقييم ولي الأمر، مربوط بالطالب مش بالمعلم
 *
 * قاعدة العرض: مفيش تقييم = null، والشاشة تكتب «—». مفيش صفر بدل غياب البيانات.
 *
 * ملاحظة على معايير الإدارة: الشاشة بتعرض المعايير اللي متخزنة فعلاً في
 * details.criteria. المعايير المعروفة ليها اسم عربي هنا، وأي معيار جديد بيتعرض
 * بمفتاحه زي ما هو — بدل ما نطبع «—» لمعيار مش بنسجله.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export type SessionRating = {
  id: string
  createdAt: string
  teacherId: string | null
  teacherName: string
  studentName: string | null
  sessionDate: string | null
  camera: string | null
  performance: number | null
  quality: number | null
  interaction: number | null
  score: number | null
  notes: string | null
  /** عمل الطالب: الحفظ · التجويد · المراجعة · الواجب — أرقام 1..5 أو null */
  studentWork: { memorization: number | null; tajweed: number | null; review: number | null; homework: number | null }
  /** الملاحظة بعد ما اتشال منها المعايير اللي ليها خانة — الجملة اللي فضلت */
  noteText: string | null
  /** التقييم فيه عمل طالب مخزّن كأرقام */
  hasWork: boolean
  /** معايير إضافية مكتوبة في ملاحظة التقييم (زي الحفظ والتجويد) — بتتعرض زي ما هي عشان الدرجة تبقى مفهومة */
  extraCriteria: { label: string; value: number }[]
  evaluatorName: string | null
  evaluatorRole: string | null
}

export type AdminRating = {
  id: string
  createdAt: string
  teacherId: string | null
  teacherName: string
  score: number | null
  criteria: Record<string, number> | null
  /** المعايير اللي متخزنة فعلاً، بترتيب ثابت وأسماء عربية */
  criteriaList: { key: string; label: string; value: number }[]
  notes: string | null
}

export type SupervisionPoints = {
  id: string
  createdAt: string
  points: number | null
  notes: string | null
  month: string | null
}

export type ParentRating = {
  id: string
  createdAt: string
  studentId: string | null
  studentName: string
  parentName: string
  month: string | null
  answers: Record<string, string>
}

/** أسماء معايير تقييم الإدارة — اللي بنسجله في details.criteria */
export const CRITERIA_LABELS: Record<string, string> = {
  commitment: 'الالتزام',
  quality: 'جودة التسميع',
  communication: 'التواصل مع الأولياء',
  speed: 'السرعة',
  attendance: 'الحضور',
}

/** ترتيب العرض: معايير موعظة ونور الأول، وبعدين أي معيار تاني */
const CRITERIA_ORDER = ['commitment', 'quality', 'communication', 'speed', 'attendance']

/** بيحوّل details.criteria لعرض: المفاتيح اللي فيها رقم بس، بأسمائها */
export function criteriaList(criteria: unknown): { key: string; label: string; value: number }[] {
  if (!criteria || typeof criteria !== 'object') return []
  const c = criteria as Record<string, unknown>
  const keys = Object.keys(c).filter((k) => {
    const n = Number(c[k])
    return Number.isFinite(n) && n > 0
  })
  keys.sort((a, b) => {
    const ia = CRITERIA_ORDER.indexOf(a)
    const ib = CRITERIA_ORDER.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib)
  })
  return keys.map((k) => ({ key: k, label: CRITERIA_LABELS[k] || k, value: Number(c[k]) }))
}

function num(v: unknown): number | null {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : null
}

function txt(v: unknown): string | null {
  const s = typeof v === 'string' ? v.trim() : ''
  return s ? s : null
}

/** بيقرأ المعايير الإضافية من نص الملاحظة (مثال: «الحفظ 1/5 · التجويد 1/5»). التفاعل ليه خانه لوحده. */
export function parseExtraCriteria(notes: string | null | undefined): { label: string; value: number }[] {
  const t = String(notes || '')
  const out: { label: string; value: number }[] = []
  const re = /([\u0621-\u064A][\u0621-\u064A\s]{0,20}?)\s*:?\s*(\d)\s*\/\s*5/g
  let m: RegExpExecArray | null
  while ((m = re.exec(t))) {
    const label = m[1].trim()
    const value = Number(m[2])
    if (!label || label.includes('التفاعل')) continue
    if (out.some((o) => o.label === label)) continue
    out.push({ label, value })
  }
  return out
}

/**
 * بيطلّع «التفاعل» من نص الملاحظة لو اتسجل نص مش رقم.
 * التقييمات القديمة كانت بتكتب التفاعل جوه الملاحظة، وله خانه لوحده في الشاشة —
 * فبننقله للخانه ونشيله من النص، عشان ما يبقاش فيه جوابين لنفس المعيار في كارت واحد.
 */
export function pullInteraction(notes: string | null): { interaction: number | null; notes: string | null } {
  const t = String(notes || '')
  if (!t) return { interaction: null, notes: null }
  let found: number | null = null
  const re = /(?:^|[·\n,،])\s*التفاعل\s*:?\s*(\d)\s*\/\s*5\s*/g
  let m: RegExpExecArray | null
  while ((m = re.exec(t))) {
    const v = Number(m[1])
    if (v >= 1 && v <= 5 && found == null) found = v
  }
  if (found == null) return { interaction: null, notes: t.trim() || null }
  const cleaned = t
    .replace(/التفاعل\s*:?\s*\d\s*\/\s*5/g, '')
    .replace(/\s*·\s*/g, ' · ')
    .replace(/^(?:\s*·\s*)+|(?:\s*·\s*)+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return { interaction: found, notes: cleaned || null }
}

/**
 * بيشيل من نص الملاحظة أي معيار ليه مكان تاني في الكارت (زي «الحفظ 3/5»)،
 * عشان المعيار ما يتعرضش مرتين في نفس الكارت.
 */
export function stripShownCriteria(notes: string | null, labels: string[]): string | null {
  let t = String(notes || '')
  if (!t.trim()) return null
  for (const label of labels) {
    const safe = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    t = t.replace(new RegExp(`${safe}\\s*:?\\s*\\d\\s*\\/\\s*5`, 'g'), '')
  }
  return (
    t
      .replace(/\s*·\s*/g, ' · ')
      .replace(/^(?:\s*·\s*)+|(?:\s*·\s*)+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim() || null
  )
}

export function mapSessionRating(row: any): SessionRating {
  const d = (row?.details || {}) as any
  const stored = num(d.interaction)
  const pulled = pullInteraction(txt(d.notes))
  const interaction = stored ?? pulled.interaction
  const rawNotes = pulled.interaction != null ? pulled.notes : txt(d.notes)
  const w = (d.student_work && typeof d.student_work === 'object' ? d.student_work : {}) as any
  const studentWork = {
    memorization: num(w.memorization),
    tajweed: num(w.tajweed),
    review: num(w.review),
    homework: num(w.homework),
  }
  const extraCriteria = parseExtraCriteria(rawNotes)
  // المعايير اللي ليها سطر لوحدها بتتشال من نص الملاحظة — مفيش معيار بيتعرض مرتين
  const notes = stripShownCriteria(rawNotes, extraCriteria.map((c) => c.label))
  return {
    id: String(row?.id || ''),
    createdAt: String(row?.created_at || ''),
    teacherId: txt(row?.entity_id) || txt(d.teacher_id),
    teacherName: txt(d.teacher_name) || 'معلم',
    studentName: txt(d.student_name),
    sessionDate: txt(d.session_date),
    camera: txt(d.camera),
    performance: num(d.performance),
    quality: num(d.quality),
    interaction,
    score: num(d.score),
    notes,
    noteText: notes,
    hasWork: Object.values(studentWork).some((v) => typeof v === 'number'),
    studentWork,
    extraCriteria,
    evaluatorName: txt(d.evaluator_name),
    evaluatorRole: txt(d.evaluator_role),
  }
}

export function mapAdminRating(row: any): AdminRating {
  const d = (row?.details || {}) as any
  return {
    id: String(row?.id || ''),
    createdAt: String(row?.created_at || ''),
    teacherId: txt(row?.entity_id),
    teacherName: txt(d.teacher_name) || 'معلم',
    score: num(d.score),
    criteria: d.criteria && typeof d.criteria === 'object' ? (d.criteria as Record<string, number>) : null,
    criteriaList: criteriaList(d.criteria),
    notes: txt(d.notes),
  }
}

/** عدد تقييمات الحصص الكلي — عشان الرقم المعروض ما يبقاش حد قائمة */
export async function countSessionRatings(sb: SupabaseClient, teacherId?: string | null): Promise<number> {
  let q = sb.from('activity_log').select('id', { count: 'exact', head: true }).eq('action', 'session_teacher_eval')
  if (teacherId) q = q.eq('entity_id', teacherId)
  const { count } = await q
  return count ?? 0
}

/** تقييمات الحصص — لكل المعلمين، أو لمعلم واحد */
export async function loadSessionRatings(
  sb: SupabaseClient,
  opts: { teacherId?: string | null; limit?: number } = {}
): Promise<SessionRating[]> {
  let q = sb
    .from('activity_log')
    .select('id, entity_id, details, created_at')
    .eq('action', 'session_teacher_eval')
    .order('created_at', { ascending: false })
    .limit(opts.limit ?? 40)
  if (opts.teacherId) q = q.eq('entity_id', opts.teacherId)
  const { data } = await q
  return (data || []).map(mapSessionRating)
}

/** تقييمات الإدارة بالمعايير لمعلم واحد */
export async function loadAdminRatings(sb: SupabaseClient, teacherId: string, limit = 20): Promise<AdminRating[]> {
  const { data } = await sb
    .from('activity_log')
    .select('id, entity_id, details, created_at')
    .eq('action', 'admin_teacher_eval')
    .eq('entity_id', teacherId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data || []).map(mapAdminRating)
}

/** نقاط الإشراف لمعلم واحد */
export async function loadSupervisionPoints(
  sb: SupabaseClient,
  teacherId: string,
  limit = 20
): Promise<SupervisionPoints[]> {
  const { data } = await sb
    .from('activity_log')
    .select('id, entity_id, details, created_at')
    .eq('action', 'supervisor_eval')
    .eq('entity_id', teacherId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data || []).map((row: any) => {
    const d = (row?.details || {}) as any
    return {
      id: String(row?.id || ''),
      createdAt: String(row?.created_at || ''),
      points: num(d.points) ?? num(d.score),
      notes: txt(d.notes),
      month: txt(d.month),
    }
  })
}

/** تقييمات أولياء الأمور لطلاب معلم واحد */
export async function loadParentRatings(
  sb: SupabaseClient,
  studentIds: string[],
  limit = 30
): Promise<ParentRating[]> {
  if (!studentIds.length) return []
  const { data } = await sb
    .from('activity_log')
    .select('id, entity_id, details, created_at')
    .eq('action', 'parent_evaluation')
    .in('entity_id', studentIds)
    .order('created_at', { ascending: false })
    .limit(limit)
  return (data || []).map((row: any) => {
    const d = (row?.details || {}) as any
    return {
      id: String(row?.id || ''),
      createdAt: String(row?.created_at || ''),
      studentId: txt(row?.entity_id),
      studentName: txt(d.student_name) || 'طالب',
      parentName: txt(d.parent_name) || 'ولي أمر',
      month: txt(d.month),
      answers: (d.answers && typeof d.answers === 'object' ? d.answers : {}) as Record<string, string>,
    }
  })
}

/** متوسط آمن: بيرجع null لو مفيش ولا قيمة */
export function average(values: (number | null | undefined)[]): number | null {
  const nums = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  if (!nums.length) return null
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10
}

/** نسبة فتح الكاميرا من التقييمات اللي فيها حالة كاميرا */
export function cameraRate(rows: SessionRating[]): { open: number; total: number; rate: number | null } {
  const withCam = rows.filter((r) => r.camera)
  const open = withCam.filter((r) => r.camera === 'مفتوحة').length
  return { open, total: withCam.length, rate: withCam.length ? Math.round((open / withCam.length) * 100) : null }
}
