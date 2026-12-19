/**
 * شهادات التقدير — الأنواع والقوالب والرسائل.
 *
 * الرسم كله بيتقرأ من مكان واحد: ART تحت. لو جت صور قوالب أو ختم حقيقية بعدين،
 * بتتحط روابطها في ART وبس — الشاشات مش هتتغير. طول ما ART فاضي، الإطار والختم
 * بيتعملوا بالـCSS بألوان الأكاديمية، ومفيش أي صورة بره المشروع.
 */
import { BRAND_NAME } from '@/lib/brand-logo'

export type Gender = 'male' | 'female'

export type TemplateKey =
  | 'mawiza_green'
  | 'mawiza_gold'
  | 'mawiza_navy'
  | 'mawiza_rose'
  | 'mawiza_kids'

export type CertificateData = {
  template: TemplateKey
  gender: Gender
  title: string
  studentName: string
  teacherName: string
  memorized: string
  progress: string
  message: string
  issueDate: string
  signer: string
}

export type CertCategory = 'official' | 'men' | 'women' | 'kids'

export const CATEGORIES: { key: CertCategory; name: string }[] = [
  { key: 'official', name: 'رسمية' },
  { key: 'men', name: 'رجال' },
  { key: 'women', name: 'نساء' },
  { key: 'kids', name: 'أطفال' },
]

/**
 * مكان واحد للرسم: صور القوالب والختم لو موجودة.
 * فاضي = الإطار والختم بالـCSS. مفيش أي رابط خارجي هنا بالتصميم.
 */
export const ART: { frames: Partial<Record<TemplateKey, string>>; seal: string } = {
  frames: {},
  seal: '',
}

/** ألوان كل قالب — بتستخدمها الشاشة لما مفيش صورة للقالب */
export const TEMPLATE_PALETTE: Record<TemplateKey, { bg: string; ink: string; gold: string; soft: string }> = {
  mawiza_green: { bg: '#f4fbf7', ink: '#00513c', gold: '#c5a45d', soft: '#e8f7f0' },
  mawiza_gold: { bg: '#fffaf0', ink: '#5a4413', gold: '#b98b2e', soft: '#fff4d6' },
  mawiza_navy: { bg: '#f3f6fb', ink: '#1c3557', gold: '#c0a062', soft: '#e6edf7' },
  mawiza_rose: { bg: '#fdf5f6', ink: '#7a2f3a', gold: '#c98d97', soft: '#fbe9ec' },
  mawiza_kids: { bg: '#f3fbfd', ink: '#155e6b', gold: '#3fa7b8', soft: '#e3f5f9' },
}

export const TEMPLATES: { key: TemplateKey; name: string; desc: string; gender?: Gender; category: CertCategory }[] = [
  { key: 'mawiza_green', name: 'أخضر الأكاديمية', desc: 'الإطار الرسمي بلون الأكاديمية', category: 'official' },
  { key: 'mawiza_gold', name: 'ذهبي كلاسيك', desc: 'إطار ذهبي على ورق عاجي', category: 'official' },
  { key: 'mawiza_navy', name: 'كحلي عصري', desc: 'كحلي وذهبي', gender: 'male', category: 'men' },
  { key: 'mawiza_rose', name: 'وردي هادئ', desc: 'وردي ناعم', gender: 'female', category: 'women' },
  { key: 'mawiza_kids', name: 'للصغار', desc: 'ألوان مبهجة للأطفال', category: 'kids' },
]

export const DEFAULT_TITLE = 'شهادة تقدير'
/** مفيش اسم موقّع مفروض — الخانة بتظهر بس لو فيها قيمة */
export const DEFAULT_SIGNER = ''
export const BRAND = BRAND_NAME

export function subtitleFor(g: Gender) {
  return g === 'female' ? 'تُمنح هذه الشهادة إلى الطالبة' : 'تُمنح هذه الشهادة إلى الطالب'
}

export function defaultMessage(g: Gender) {
  return g === 'female'
    ? 'تقديرًا لجهدها وحرصها على كتاب الله تعالى، نسأل الله أن يبارك فيها وينفع بها.'
    : 'تقديرًا لجهده وحرصه على كتاب الله تعالى، نسأل الله أن يبارك فيه وينفع به.'
}

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

export function fmtArabicDate(d: string) {
  const s = String(d || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''
  const [y, m, day] = s.split('-').map(Number)
  return `${day} ${MONTHS[m - 1]} ${y}`
}

export function fmtShortDate(d: string) {
  const s = String(d || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''
  const [y, m, day] = s.split('-')
  return `${day}/${m}/${y}`
}

export function whatsappMessage(o: { studentName: string; gender: Gender; url: string }) {
  const who = o.gender === 'female' ? 'الطالبة' : 'الطالب'
  return [
    'السلام عليكم ورحمة الله وبركاته 🌹',
    '',
    `يسرّنا إهداء ${who} ${o.studentName} شهادة تقدير من ${BRAND} 🏅`,
    '',
    `رابط الشهادة: ${o.url}`,
  ].join('\n')
}
