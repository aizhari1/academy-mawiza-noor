import { SettingsPanel } from '@/components/SettingsPanel'

export const dynamic = 'force-dynamic'

export default function SupervisorSettingsPage() {
  return (
    <div className="min-h-dvh bg-[#eefdf6] max-w-lg mx-auto pb-16">
      <header className="px-4 py-3">
        <h1 className="text-[16px] font-bold">الإعدادات</h1>
        <p className="text-[11px]" style={{ color: '#6f7974' }}>
          المظهر · الإشعارات · تسجيل الجهاز
        </p>
      </header>
      <SettingsPanel backHref="/supervisor" />
    </div>
  )
}
