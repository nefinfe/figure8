import Link from "next/link";
import { prisma } from "@/lib/db";
import { ORDER_STATUS_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

const STATUS_GROUPS: Array<{ key: string; statuses: string[]; label: string }> = [
  { key: "active", statuses: ["CREATED", "PAID", "ORDERED", "IN_TRANSIT"], label: "В РАБОТЕ" },
  { key: "delivered", statuses: ["DELIVERED"], label: "ДОСТАВЛЕНО" },
  { key: "cancelled", statuses: ["CANCELLED"], label: "ОТМЕНЕНО" },
];

export default async function AdminOrdersPage() {
  const orders = await prisma.order
    .findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true, user: true },
      take: 200,
    })
    .catch(() => []);

  return (
    <div className="px-4 py-4 space-y-6">
      <div>
        <div className="label-mono">A3 / ORDERS</div>
        <div className="font-display text-3xl">ЗАКАЗЫ ({orders.length})</div>
      </div>

      {STATUS_GROUPS.map((g) => {
        const list = orders.filter((o) => g.statuses.includes(o.status));
        if (list.length === 0) return null;
        return (
          <section key={g.key}>
            <div className="label-mono mb-2">{g.label}</div>
            <ul className="border-y border-line divide-y divide-line">
              {list.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] tracking-widest2 text-muted">
                        {new Date(o.createdAt).toLocaleString("ru-RU", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="font-display text-lg uppercase">{o.shortCode}</div>
                      <div className="font-mono text-[11px] truncate">
                        {o.buyerName}
                        {o.user.tgUsername ? ` · @${o.user.tgUsername}` : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-mono text-[10px] tracking-widest2 uppercase ${
                          o.status === "CANCELLED" ? "text-danger" : o.status === "DELIVERED" ? "text-fg" : "text-accent"
                        }`}
                      >
                        {ORDER_STATUS_LABELS[o.status] ?? o.status}
                      </div>
                      <div className="font-mono text-sm font-bold">
                        {o.totalKzt.toLocaleString("ru-RU")} ₸
                      </div>
                      <div className="font-mono text-[10px] text-muted">
                        {o.items.length} поз.
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {orders.length === 0 && (
        <div className="border border-line p-8 text-center">
          <div className="font-display text-2xl text-muted">ПУСТО</div>
        </div>
      )}
    </div>
  );
}
