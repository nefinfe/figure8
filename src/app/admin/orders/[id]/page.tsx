import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { StatusTimeline } from "@/components/primitives";
import { AdminOrderStatus } from "@/components/admin/AdminOrderStatus";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({
  params,
}: {
  params: { id: string };
}) {
  const order = await prisma.order
    .findUnique({
      where: { id: params.id },
      include: {
        items: true,
        events: { orderBy: { createdAt: "asc" } },
        user: true,
      },
    })
    .catch(() => null);

  if (!order) notFound();

  return (
    <div className="px-4 py-4 space-y-5">
      <div>
        <div className="label-mono">A3 / ORDER</div>
        <div className="font-display text-3xl">{order.shortCode}</div>
        <div className="font-mono text-[11px] text-muted">
          {new Date(order.createdAt).toLocaleString("ru-RU")}
        </div>
      </div>

      <div className="border border-line p-4 space-y-1">
        <div className="label-mono">Покупатель</div>
        <div className="font-mono text-sm font-bold">{order.buyerName}</div>
        <div className="font-mono text-sm">
          <a href={`tel:${order.buyerPhone}`} className="underline">
            {order.buyerPhone}
          </a>
        </div>
        {order.user.tgUsername && (
          <div className="font-mono text-sm">
            <a
              href={`https://t.me/${order.user.tgUsername}`}
              target="_blank"
              rel="noreferrer"
              className="underline text-accent"
            >
              @{order.user.tgUsername}
            </a>
          </div>
        )}
        <div className="font-mono text-sm whitespace-pre-line mt-2">{order.buyerAddress}</div>
        {order.buyerComment && (
          <div className="font-mono text-[12px] text-muted whitespace-pre-line mt-2 border-t border-line pt-2">
            {order.buyerComment}
          </div>
        )}
      </div>

      <div className="border border-line p-4">
        <div className="label-mono mb-2">Состав</div>
        <ul className="space-y-1">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-2 font-mono text-[13px]">
              <span className="truncate">
                {it.itemName}
                {it.sizeLabel ? ` · ${it.sizeLabel}` : ""}
              </span>
              <span className="font-bold">{it.priceKzt.toLocaleString("ru-RU")} ₸</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between items-baseline mt-3 pt-3 border-t border-line">
          <div className="label-mono">Итого</div>
          <div className="font-display text-2xl">{order.totalKzt.toLocaleString("ru-RU")} ₸</div>
        </div>
      </div>

      <div className="border border-line p-4">
        <div className="label-mono mb-3">История</div>
        <StatusTimeline
          status={order.status}
          events={order.events.map((e) => ({
            status: e.status,
            createdAt: e.createdAt,
            note: e.note,
          }))}
        />
      </div>

      <div className="border border-accent p-4">
        <AdminOrderStatus orderId={order.id} current={order.status} />
      </div>
    </div>
  );
}
