"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "@/lib/api-client";

export function AdminItemRowActions({
  id,
  slug,
  status,
  name,
}: {
  id: string;
  slug: string;
  status: string;
  name: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const cycleStatus = async () => {
    setBusy(true);
    const next =
      status === "AVAILABLE" ? "SOLD_OUT" : status === "SOLD_OUT" ? "HIDDEN" : "AVAILABLE";
    try {
      await apiFetch(`/api/admin/items/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    } catch (e) {
      alert("Ошибка: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const del = async () => {
    if (!confirm(`Удалить "${name}"?`)) return;
    setBusy(true);
    try {
      await apiFetch(`/api/admin/items/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (e) {
      alert("Ошибка: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-1">
      <button
        disabled={busy}
        onClick={cycleStatus}
        className="font-mono text-[9px] tracking-widest2 uppercase border border-line px-2 py-1 hover:border-fg disabled:opacity-50"
      >
        {status === "AVAILABLE" ? "→ ПРОД." : status === "SOLD_OUT" ? "→ СКРЫТЬ" : "→ ВЕРНУТЬ"}
      </button>
      <Link
        href={`/admin/items/${id}`}
        className="font-mono text-[9px] tracking-widest2 uppercase border border-line px-2 py-1 text-center hover:border-fg"
      >
        EDIT
      </Link>
      <Link
        href={`/item/${slug}`}
        className="font-mono text-[9px] tracking-widest2 uppercase text-muted text-center"
      >
        VIEW
      </Link>
      <button
        disabled={busy}
        onClick={del}
        className="font-mono text-[9px] tracking-widest2 uppercase border border-line px-2 py-1 text-danger hover:border-danger disabled:opacity-50"
      >
        DEL
      </button>
    </div>
  );
}
