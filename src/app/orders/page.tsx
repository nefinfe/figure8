import Link from "next/link";
import { SectionTitle, PriceTag } from "@/components/primitives";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ORDER_STATUS_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getSessionUser().catch(() => null);

  if (!session) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="font-display text-4xl text-muted">ОТКРОЙТЕ В TELEGRAM</div>
        <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
          OPEN VIA TELEGRAM TO SEE YOUR ORDERS
        </div>
      </div>
    );
  }

  const orders = await prisma.order
    .findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 50,
    })
    .catch(() => []);

  return (
    <div className="px-4">
      <SectionTitle code="04 / ORDERS" title="ЗАКАЗЫ" />
      {orders.length === 0 ? (
        <div className="py-20 text-center">
          <div className="font-display text-3xl text-muted">ПУСТО</div>
          <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
            NO ORDERS YET
          </div>
        </div>
      ) : (
        <ul className="border-y border-line divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.shortCode}`}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tracking-widest2 text-muted">
                    {new Date(o.createdAt).toLocaleString("ru-RU", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div className="font-display text-xl uppercase">{o.shortCode}</div>
                  <div className="font-mono text-[11px] text-muted">
                    {o.items.length} поз.
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`font-mono text-[11px] tracking-widest2 uppercase ${
                      o.status === "DELIVERED"
                        ? "text-fg"
                        : o.status === "CANCELLED"
                        ? "text-danger"
                        : "text-accent"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[o.status] ?? o.status}
                  </div>
                  <PriceTag priceKzt={o.totalKzt} size="md" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
