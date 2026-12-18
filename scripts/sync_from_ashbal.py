#!/usr/bin/env python3
"""Transform ashbal-islam source into academy-mawiza-noor brand."""
from pathlib import Path

src = Path('ashbal')
dst = Path('mawiza')
TEXT_EXT = {'.ts','.tsx','.js','.jsx','.mjs','.cjs','.json','.css','.md','.html','.txt','.yml','.yaml','.svg','.xml'}
skip_dirs = {'.git', 'node_modules', '.next', 'android-app', '.github'}

def transform(text: str) -> str:
    pairs = [
        ('ashbal.local', 'mawiza.local'),
        ('AshbalADMIN', 'MawizaADMIN'),
        ('ashbal_session', 'mawiza_session'),
        ('ashbal_role', 'mawiza_role'),
        ('ashbal_', 'mawiza_'),
        ('InstallAshbal', 'InstallMawiza'),
        ('أشبال الإسلام', 'موعظة ونور'),
        ('أكاديمية أشبال', 'أكاديمية موعظة ونور'),
        ('أشبال', 'موعظة ونور'),
        ('Ashbal', 'Mawiza'),
        ('ashbal-islam', 'academy-mawiza-noor'),
        ('ashbal', 'mawiza'),
        ('https://bmemllsjduxlqmwnpfya.supabase.co', 'https://piozgpqznyclihxxsufj.supabase.co'),
        ('sb_publishable_LM3NJ51Ab6W1gLnE3fKxcQ_T0KOV0Ar', 'sb_publishable_RI0oKv_w26IzocHkJmrWiw_cvaSQeW0'),
    ]
    for a, b in pairs:
        text = text.replace(a, b)
    text = text.replace('موعظة ونور ونور', 'موعظة ونور')
    return text

updated = 0
added = 0
for p in src.rglob('*'):
    if not p.is_file():
        continue
    rel = p.relative_to(src)
    if any(part in skip_dirs for part in rel.parts):
        continue
    out = dst / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    exists = out.exists()
    if p.suffix.lower() in TEXT_EXT or p.name in {'.gitignore', '.env.example'}:
        try:
            text = transform(p.read_text(encoding='utf-8'))
        except Exception:
            data = p.read_bytes()
            if exists and out.read_bytes() == data:
                continue
            out.write_bytes(data)
            updated += 1 if exists else 0
            added += 0 if exists else 1
            continue
        if exists and out.read_text(encoding='utf-8') == text:
            continue
        out.write_text(text, encoding='utf-8')
    else:
        data = p.read_bytes()
        if exists and out.read_bytes() == data:
            continue
        out.write_bytes(data)
    if exists:
        updated += 1
    else:
        added += 1

brand = Path('mawiza/src/lib/brand-logo.ts')
brand.parent.mkdir(parents=True, exist_ok=True)
brand.write_text(
    """/** شعار أكاديمية موعظة ونور */
export const BRAND_LOGO_SRC =
  'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/brand/logo.png'

export const BRAND_ICON_192 =
  'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/brand/icon-192.png'

export const BRAND_ICON_512 =
  'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/brand/icon-512.png'

export const BRAND_APPLE_TOUCH =
  'https://piozgpqznyclihxxsufj.supabase.co/storage/v1/object/public/brand/apple-touch-icon.png'

export const BRAND_NAME = 'موعظة ونور'
export const BRAND_TAGLINE = 'لتعليم القرآن الكريم وعلومه'
""",
    encoding='utf-8',
)

ia = dst / 'src/components/InstallAshbal.tsx'
im = dst / 'src/components/InstallMawiza.tsx'
if ia.exists():
    im.write_text(transform(ia.read_text(encoding='utf-8')), encoding='utf-8')
    ia.unlink()

pkg = dst / 'package.json'
if pkg.exists():
    t = pkg.read_text(encoding='utf-8')
    t = t.replace('"name": "mawiza-islam"', '"name": "academy-mawiza-noor"')
    t = t.replace('"name": "ashbal-islam"', '"name": "academy-mawiza-noor"')
    pkg.write_text(t, encoding='utf-8')

print(f'updated={updated} added={added}')
