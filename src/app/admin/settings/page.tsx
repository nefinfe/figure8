import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const s = await getSettings();
  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <div className="label-mono">A6 / SETUP</div>
        <div className="font-display text-3xl">НАСТРОЙКИ</div>
      </div>
      <SettingsForm initial={s} />
    </div>
  );
}
