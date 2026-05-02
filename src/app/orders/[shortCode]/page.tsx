import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { SectionTitle, PriceTag, StatusTimeline } from "@/components/primitives";
import { OrderCancelButton } from "@/components/OrderCancelButton";
import { TgBackButton } from "@/components/TgBackButton";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: { shortCode: string };
  searchParams: { placed?: string };
}) {
  const session = await getSessionUser().catch(() => null);
  if (!session) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="font-display text-3xl text-muted">ОТКРОЙТЕ В TELEGRAM</div>
      </div>
    );
  }

  const order = await prisma.order
    .findUnique({
      where: { shortCode: params.shortCode },
      include: {
        items: true,
        events: { orderBy: { createdAt: "asc" } },
      },
    })
    .catch(() => null);

  if (!order) notFound();
  if (order.userId !== session.id && !session.isAdmin) notFound();

  const justPlaced = searchParams.placed === "1";
  const canCancel = order.status === "CREATED" || order.status === "PAID";

  return (
    <div className="px-4 pb-8">
      <TgBackButton href="/orders" />
      <SectionTitle code={order.shortCode} title="ЗАКАЗ" />

      {justPlaced && (
        <div className="border border-accent text-accent font-mono text-[11px] tracking-widest2 uppercase p-3 mt-4">
          ЗАКАЗ ОТПРАВЛЕН. МЫ СВЯЖЕМСЯ С ВАМИ В TELEGRAM.
        </div>
      )}

      <div className="py-4">
        <StatusTimeline
          status={order.status}
          events={order.events.map((e) => ({
            status: e.status,
            createdAt: e.createdAt,
            note: e.note,
          }))}
        />
      </div>

      <div className="border-y border-line py-3 space-y-1">
        <div className="label-mono">Получатель</div>
        <div className="font-mono text-sm">{order.buyerName}</div>
        <div className="font-mono text-sm">{order.buyerPhone}</div>
        <div className="font-mono text-sm whitespace-pre-line">{order.buyerAddress}</div>
        {order.buyerComment && (
          <div className="font-mono text-[12px] text-muted whitespace-pre-line mt-2">
            {order.buyerComment}
          </div>
        )}
      </div>

      <div className="py-3 border-b border-line">
        <div className="label-mono mb-2">Состав</div>
        <ul className="space-y-2">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-2 font-mono text-[13px]">
              <span className="truncate">
                {it.itemName}
                {it.sizeLabel ? ` · ${it.sizeLabel}` : ""}
              </span>
              <PriceTag priceKzt={it.priceKzt} size="sm" />
            </li>
          ))}
        </ul>
        <div className="flex justify-between items-baseline mt-3">
          <div className="label-mono">Итого</div>
          <PriceTag priceKzt={order.totalKzt} size="lg" showAll />
        </div>
      </div>

      {canCancel && (
        <div className="py-6">
          <OrderCancelButton shortCode={order.shortCode} />
        </div>
      )}
    </div>
  );
}
