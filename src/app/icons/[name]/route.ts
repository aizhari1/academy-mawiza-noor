import { NextRequest, NextResponse } from 'next/server'
import {
  BRAND_LOGO_SRC,
  BRAND_ICON_192,
  BRAND_ICON_512,
  BRAND_APPLE_TOUCH,
} from '@/lib/brand-logo'

/** أيقونات التطبيق — كلها من شعار موعظة ونور الرسمي في bucket الـ brand */
const SOURCES: Record<string, string> = {
  'icon-192.png': BRAND_ICON_192,
  'icon-512.png': BRAND_ICON_512,
  'apple-touch-icon.png': BRAND_APPLE_TOUCH,
  'logo.png': BRAND_LOGO_SRC,
  'logo.jpg': BRAND_LOGO_SRC,
  'icon-48.png': BRAND_ICON_192,
  'icon-72.png': BRAND_ICON_192,
  'icon-96.png': BRAND_ICON_192,
  'icon-128.png': BRAND_ICON_192,
  'icon-144.png': BRAND_ICON_192,
  'icon-152.png': BRAND_ICON_192,
  'icon-180.png': BRAND_APPLE_TOUCH,
  'icon-256.png': BRAND_ICON_512,
  'icon-384.png': BRAND_ICON_512,
  'favicon.ico': BRAND_ICON_192,
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params
  const src = SOURCES[name]
  if (!src) return new NextResponse('Not found', { status: 404 })
  try {
    const res = await fetch(src, { next: { revalidate: 3600 } })
    if (!res.ok) throw new Error('icon fetch failed')
    return new NextResponse(await res.arrayBuffer(), {
      headers: {
        'Content-Type': res.headers.get('content-type') || 'image/png',
        'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      },
    })
  } catch {
    return new NextResponse('Icon unavailable', { status: 502 })
  }
}
