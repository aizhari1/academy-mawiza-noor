import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const BASE = 'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/certificates'

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const path = url.searchParams.get('path') || ''
  if (!path || path.includes('..') || path.startsWith('/')) {
    return NextResponse.json({ error: 'bad path' }, { status: 400 })
  }
  const target = `${BASE}/${path}`
  try {
    const res = await fetch(target, { cache: 'no-store' })
    if (!res.ok) {
      return NextResponse.json({ error: 'not found' }, { status: 404 })
    }
    const buf = await res.arrayBuffer()
    const type = res.headers.get('content-type') || 'application/octet-stream'
    return new NextResponse(buf, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch {
    return NextResponse.json({ error: 'fetch failed' }, { status: 502 })
  }
}
