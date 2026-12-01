/** عدّاد حصص الطالب — منطق مشترك */

export function nextSessionNum(last: number | null | undefined): number {
  const n = Number(last || 0)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) + 1 : 1
}

export function formatSessionProgress(last: number | null | undefined, monthly: number | null | undefined): string {
  const l = Math.max(0, Math.floor(Number(last || 0)))
  const m = Math.max(1, Math.floor(Number(monthly || 8)))
  return `${l} / ${m}`
}

export function isPackageComplete(last: number | null | undefined, monthly: number | null | undefined): boolean {
  const l = Math.max(0, Math.floor(Number(last || 0)))
  const m = Math.max(1, Math.floor(Number(monthly || 8)))
  return l >= m
}
