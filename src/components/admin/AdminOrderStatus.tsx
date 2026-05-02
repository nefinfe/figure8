"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import { ORDER_STATUS_LABELS } from "@/lib/format";

const STATUSES = ["CREATED", "PAID", "ORDERED", "IN_TRANSIT", "DELIVERED", "CANCELLED"] as const;

export function AdminOrderStatus({
  orderId,
  current,
}: {
  orderId: string;
  current: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const change = async (status: string) => {
    if (status === current && !note) return;
    if (!confirm(`Установить статус: ${ORDER_STATUS_LABELS[status]}?`)) return;
    setBusy(true);
    setErr(null);
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: "POST",
        body: JSON.stringify({ status, note: note || null }),
      });
      setNote("");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="label-mono">Изменить статус</div>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Заметка (необязательно)"
        className="brutal-input min-h-[60px]"
      />
      <div className="grid grid-cols-2 gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            disabled={busy}
            onClick={() => change(s)}
            className={`px-3 py-2 font-mono text-[11px] tracking-widest2 uppercase border ${
              s === current
                ? "border-accent bg-accent text-bg"
                : s === "CANCELLED"
                ? "border-line text-danger hover:border-danger"
                : "border-line hover:border-fg"
            } disabled:opacity-50`}
          >
            {ORDER_STATUS_LABELS[s]}
          </button>
        ))}
      </div>
      {err && <div className="text-danger font-mono text-[11px]">{err}</div>}
    </div>
  );
}
