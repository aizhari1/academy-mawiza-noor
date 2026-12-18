export type Gender = 'male' | 'female'
export type TemplateKey =
  | 'mawiza_green'
  | 'mawiza_blue'
  | 'mawiza_burgundy'
  | 'mawiza_turquoise'
  | 'gold'
  | 'emerald'
  | 'royal'
  | 'rose'
  | 'medal'
  | 'kids'
  | 'boys'
  | 'girls'
  | 'men'
  | 'women'
  | 'navy'
  | 'kids_toddlers'
  | 'kids_boys'
  | 'kids_boys2'
  | 'men_teachers'
  | 'mawiza_boys'
  | 'mawiza_girls'
  | 'mawiza_men'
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

/** روابط مباشرة من Supabase (CORS مفتوح) + بروكسي احتياطي */
const SB = 'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/certificates'

export const OFFICIAL_BG: Record<string, string> = {
  mawiza_green: `${SB}/templates/green.jpg?v=3`,
  mawiza_blue: `${SB}/templates/blue.jpg?v=3`,
  mawiza_burgundy: `${SB}/templates/burgundy.jpg?v=3`,
  mawiza_turquoise: `${SB}/templates/turquoise.jpg?v=3`,
  kids_toddlers: '/api/cert-ready?f=kids-toddlers',
  kids_boys: '/api/cert-ready?f=kids-boys',
  kids_boys2: '/api/cert-ready?f=kids-boys2',
  men_teachers: '/api/cert-ready?f=men-teachers',
  mawiza_boys: '/certificates/templates/mawiza-boys.jpg',
  mawiza_girls: '/certificates/templates/mawiza-girls.jpg',
  mawiza_men: '/certificates/templates/mawiza-men.jpg',
  mawiza_kids: '/certificates/templates/mawiza-kids-mixed.jpg',
}

export const OFFICIAL_BG_PROXY: Record<string, string> = {
  mawiza_green: '/api/cert-asset?f=templates/green.jpg',
  mawiza_blue: '/api/cert-asset?f=templates/blue.jpg',
  mawiza_burgundy: '/api/cert-asset?f=templates/burgundy.jpg',
  mawiza_turquoise: '/api/cert-asset?f=templates/turquoise.jpg',
  kids_toddlers: '/api/cert-ready?f=kids-toddlers',
  kids_boys: '/api/cert-ready?f=kids-boys',
  kids_boys2: '/api/cert-ready?f=kids-boys2',
  men_teachers: '/api/cert-ready?f=men-teachers',
  mawiza_boys: '/certificates/templates/mawiza-boys.jpg',
  mawiza_girls: '/certificates/templates/mawiza-girls.jpg',
  mawiza_men: '/certificates/templates/mawiza-men.jpg',
  mawiza_kids: '/certificates/templates/mawiza-kids-mixed.jpg',
}

export const SEAL_URL = `${SB}/seal.png?v=2`
export const SEAL_URL_PROXY = '/api/cert-asset?f=seal.png'

export const TEMPLATES: {
  key: TemplateKey
  name: string
  desc: string
  gender?: Gender
  category: CertCategory
}[] = [
  { key: 'mawiza_green', name: 'شكر وتقدير — أخضر', desc: 'القالب الرسمي الأخضر', category: 'official' },
  { key: 'mawiza_blue', name: 'تقدير — أزرق', desc: 'القالب الرسمي الأزرق', category: 'official' },
  { key: 'mawiza_burgundy', name: 'تقدير — عنابي', desc: 'القالب الرسمي العنابي', category: 'official' },
  { key: 'mawiza_turquoise', name: 'شكر — تركواز', desc: 'القالب الرسمي التركواز', category: 'official' },
  { key: 'men_teachers', name: 'المعلمون — تصميم جاهز', desc: 'تصميم جاهز · معلمان', gender: 'male', category: 'men' },
  { key: 'navy', name: 'كحلي عصري', desc: 'كحلي وذهبي · تصميم عصري', gender: 'male', category: 'men' },
  { key: 'men', name: 'أخضر وقور', desc: 'أخضر وذهبي وقور', gender: 'male', category: 'men' },
  { key: 'gold', name: 'ذهبي كلاسيك', desc: 'إطار ذهبي على ورق عاجي', gender: 'male', category: 'men' },
  { key: 'women', name: 'ورود هادئة', desc: 'ورود ناعمة بالوردي', gender: 'female', category: 'women' },
  { key: 'rose', name: 'وردي مزخرف', desc: 'إطار وردي منقّط', gender: 'female', category: 'women' },
  { key: 'medal', name: 'ميدالية التفوّق', desc: 'وسام بأكاليل الغار', gender: 'female', category: 'women' },
  { key: 'boys', name: 'الموعظة ونور (أولاد)', desc: 'أزرق مرح', gender: 'male', category: 'kids' },
  { key: 'girls', name: 'الزهرات (بنات)', desc: 'وردي مرح', gender: 'female', category: 'kids' },
  { key: 'kids_toddlers', name: 'الموعظة ونور الصغار', desc: 'تصميم جاهز · طفلان', category: 'kids' },
  { key: 'kids_boys', name: 'الموعظة ونور — صبيان', desc: 'تصميم جاهز · صبيان', gender: 'male', category: 'kids' },
  { key: 'kids_boys2', name: 'الموعظة ونور — صبيان 2', desc: 'تصميم جاهز · صبيان', gender: 'male', category: 'kids' },
  { key: 'kids', name: 'موعظة ونور المرح', desc: 'ألوان وفرحة للصغار', category: 'kids' },
  { key: 'mawiza_boys', name: 'موعظة ونور — صبيان', desc: 'تصميم جاهز · صبيان', gender: 'male', category: 'kids' },
  { key: 'mawiza_kids', name: 'موعظة ونور — ولد وبنت', desc: 'تصميم جاهز · طفل وطفلة', category: 'kids' },
  { key: 'mawiza_men', name: 'موعظة ونور — رجال', desc: 'تصميم جاهز · رجلان', gender: 'male', category: 'men' },
  { key: 'mawiza_girls', name: 'موعظة ونور — نساء', desc: 'تصميم جاهز · فتاتان', gender: 'female', category: 'women' },
]

export const DEFAULT_TITLE = 'شهادة تقدير'
export const DEFAULT_SIGNER = 'مدير موعظة ونور'
export const BRAND = 'أكاديمية موعظة ونور'

export function subtitleFor(g: Gender) {
  return g === 'female' ? 'تُمنح هذه الشهادة إلى الطالبة' : 'تُمنح هذه الشهادة إلى الطالب'
}

export function defaultMessage(g: Gender) {
  return g === 'female'
    ? 'تقديرًا لجهدها المتميّز وحرصها على حفظ كتاب الله تعالى والتزامها وتفوّقها، نسأل الله أن يبارك فيها وينفع بها.'
    : 'تقديرًا لجهده المتميّز وحرصه على حفظ كتاب الله تعالى والتزامه وتفوّقه، نسأل الله أن يبارك فيه وينفع به.'
}

export function fmtArabicDate(d: string) {
  const s = String(d || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''
  const months = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر',
  ]
  const [y, m, day] = s.split('-').map(Number)
  return `${day} ${months[m - 1]} ${y}`
}

export function fmtShortDate(d: string) {
  const s = String(d || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return ''
  const [y, m, day] = s.split('-')
  return `${day}/${m}/${y}`
}

export function whatsappMessage(o: { studentName: string; gender: Gender; url: string }) {
  const who = o.gender === 'female' ? 'الطالبة' : 'الطالب'
  const pron = o.gender === 'female' ? 'وزادها علمًا ونفع بها' : 'وزاده علمًا ونفع به'
  return [
    'السلام عليكم ورحمة الله وبركاته 🌹',
    '',
    `يسرّنا إهداء ${who} ${o.studentName} شهادة تقدير من ${BRAND} 🏅`,
    '',
    `رابط الشهادة: ${o.url}`,
    '',
    `بارك الله فيه${o.gender === 'female' ? 'ا' : ''} ${pron} 🤲`.replace('فيهه', 'فيه'),
  ].join('\n')
}
