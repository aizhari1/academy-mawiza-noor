# GitHub Actions — أكاديمية موعظة ونور

## CI (`ci.yml`)

| الحدث | ماذا يفعل |
|--------|-----------|
| Push على `main` | تثبيت الحزم + `next build` |
| Pull Request على `main` | نفس البناء (للتحقق قبل الدمج) |
| **Run workflow** يدوي | بناء + (اختياري) نشر Vercel |

## النشر على Vercel

الربط الحالي: **Vercel ↔ GitHub** ينشر تلقائيًا عند كل push على `main`.

### نشر يدوي من Actions (اختياري)

1. من Vercel → Account Settings → Tokens → أنشئ Token
2. في المستودع: **Settings → Secrets and variables → Actions** أضف:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID` (من `.vercel/project.json` أو لوحة الفريق)
   - `VERCEL_PROJECT_ID` = `prj_qrl6SIOwi8oRjJzMfpSEzSMxa3dt`
3. Actions → **CI** → **Run workflow**

بدون هذه الأسرار، زر التشغيل اليدوي هيبني فقط وخطوة Deploy هتفشل لو اتشغلت.
