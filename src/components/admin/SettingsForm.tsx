"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrutalistButton } from "@/components/primitives";
import { apiFetch } from "@/lib/api-client";

export type SettingsFormInitial = {
  fxKztToRub: number;
  fxKztToUsd: number;
  marqueeText: string;
  contactsText: string;
  termsText: string;
};

export function SettingsForm({ initial }: { initial: SettingsFormInitial }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const set = <K extends keyof SettingsFormInitial>(k: K, v: SettingsFormInitial[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          fxKztToRub: Number(data.fxKztToRub) || 0.18,
          fxKztToUsd: Number(data.fxKztToUsd) || 0.0021,
          marqueeText: data.marqueeText,
          contactsText: data.contactsText,
          termsText: data.termsText,
        }),
      });
      setMsg("Сохранено.");
      router.refresh();
    } catch (e) {
      setMsg("Ошибка: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="label-mono mb-2">1 KZT = X RUB</div>
          <input
            inputMode="decimal"
            value={data.fxKztToRub}
            onChange={(e) =>
              set("fxKztToRub", Number(e.target.value.replace(",", ".")) || 0)
            }
            className="brutal-input"
          />
        </div>
        <div>
          <div className="label-mono mb-2">1 KZT = X USD</div>
          <input
            inputMode="decimal"
            value={data.fxKztToUsd}
            onChange={(e) =>
              set("fxKztToUsd", Number(e.target.value.replace(",", ".")) || 0)
            }
            className="brutal-input"
          />
        </div>
      </div>

      <div>
        <div className="label-mono mb-2">Текст бегущей строки</div>
        <input
          value={data.marqueeText}
          onChange={(e) => set("marqueeText", e.target.value)}
          className="brutal-input"
        />
      </div>

      <div>
        <div className="label-mono mb-2">Контакты</div>
        <textarea
          value={data.contactsText}
          onChange={(e) => set("contactsText", e.target.value)}
          className="brutal-input min-h-[80px]"
        />
      </div>

      <div>
        <div className="label-mono mb-2">Условия / правила</div>
        <textarea
          value={data.termsText}
          onChange={(e) => set("termsText", e.target.value)}
          className="brutal-input min-h-[120px]"
        />
      </div>

      {msg && (
        <div className="font-mono text-[11px] border border-line p-2">{msg}</div>
      )}

      <BrutalistButton variant="accent" block size="lg" onClick={submit} disabled={busy}>
        {busy ? "СОХРАНЕНИЕ..." : "СОХРАНИТЬ"}
      </BrutalistButton>
    </div>
  );
}
