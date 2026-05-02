"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrutalistButton } from "./primitives";
import { apiFetch } from "@/lib/api-client";
import { useTg } from "./TgProvider";

export function OrderCancelButton({ shortCode }: { shortCode: string }) {
  const router = useRouter();
  const { haptic } = useTg();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const cancel = async () => {
    if (!confirm("Отменить заказ?")) return;
    setBusy(true);
    setErr(null);
    try {
      await apiFetch(`/api/orders/${shortCode}/cancel`, { method: "POST" });
      haptic("success");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      haptic("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {err && <div className="text-danger font-mono text-[11px] mb-2">{err}</div>}
      <BrutalistButton variant="danger" block onClick={cancel} disabled={busy}>
        {busy ? "ОТМЕНА..." : "ОТМЕНИТЬ ЗАКАЗ"}
      </BrutalistButton>
    </div>
  );
}
