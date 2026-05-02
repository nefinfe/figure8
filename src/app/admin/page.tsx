import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [available, sold, hidden, openOrders, totalOrders] = await Promise.all([
    prisma.item.count({ where: { status: "AVAILABLE" } }).catch(() => 0),
    prisma.item.count({ where: { status: "SOLD_OUT" } }).catch(() => 0),
    prisma.item.count({ where: { status: "HIDDEN" } }).catch(() => 0),
    prisma.order
      .count({
        where: { status: { in: ["CREATED", "PAID", "ORDERED", "IN_TRANSIT"] } },
      })
      .catch(() => 0),
    prisma.order.count().catch(() => 0),
  ]);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="grid grid-cols-2 gap-px bg-line border border-line">
        <Stat label="В наличии" value={available} accent />
        <Stat label="Продано" value={sold} />
        <Stat label="Скрыто" value={hidden} />
        <Stat label="В работе" value={openOrders} accent />
      </div>

      <div className="grid grid-cols-1 gap-2">
        <Link href="/admin/items/new" className="block border border-fg p-4 hover:bg-fg hover:text-bg">
          <div className="label-mono">A1</div>
          <div className="font-display text-2xl mt-1">+ ДОБАВИТЬ ТОВАР</div>
        </Link>
        <Link href="/admin/orders" className="block border border-line p-4 hover:border-fg">
          <div className="label-mono">A3</div>
          <div className="font-display text-2xl mt-1">ЗАКАЗЫ ({totalOrders})</div>
        </Link>
        <Link href="/admin/items" className="block border border-line p-4 hover:border-fg">
          <div className="label-mono">A1</div>
          <div className="font-display text-2xl mt-1">ВСЕ ТОВАРЫ</div>
        </Link>
        <Link href="/admin/settings" className="block border border-line p-4 hover:border-fg">
          <div className="label-mono">A6</div>
          <div className="font-display text-2xl mt-1">НАСТРОЙКИ</div>
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="bg-bg p-4">
      <div className="label-mono">{label}</div>
      <div className={`font-display text-4xl mt-1 ${accent ? "text-accent" : ""}`}>
        {value}
      </div>
    </div>
  );
}
