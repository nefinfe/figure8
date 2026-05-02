import Link from "next/link";
import { prisma } from "@/lib/db";
import { ITEM_STATUS_LABELS } from "@/lib/format";
import { AdminItemRowActions } from "@/components/admin/AdminItemRowActions";

export const dynamic = "force-dynamic";

export default async function AdminItemsPage() {
  const items = await prisma.item
    .findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: { photos: { take: 1, orderBy: { order: "asc" } }, categories: true },
    })
    .catch(() => []);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <div className="label-mono">A1 / ITEMS</div>
          <div className="font-display text-3xl">ТОВАРЫ ({items.length})</div>
        </div>
        <Link
          href="/admin/items/new"
          className="font-mono text-[10px] tracking-widest2 uppercase border border-accent bg-accent text-bg px-3 py-2 font-bold"
        >
          + НОВЫЙ
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="border border-line p-8 text-center">
          <div className="font-display text-2xl text-muted">ПУСТО</div>
          <div className="font-mono text-[11px] text-muted tracking-widest2 mt-1">
            ADD YOUR FIRST ITEM
          </div>
        </div>
      ) : (
        <ul className="border-y border-line divide-y divide-line">
          {items.map((it) => (
            <li key={it.id} className="flex gap-3 py-3 items-center">
              <div className="w-14 aspect-[3/4] bg-line shrink-0">
                {it.photos[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={it.photos[0].url}
                    alt=""
                    className="photo-treat w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="label-mono truncate">{it.brand}</div>
                <Link href={`/admin/items/${it.id}`} className="block">
                  <div className="font-display text-lg uppercase line-clamp-1">{it.name}</div>
                </Link>
                <div className="font-mono text-[11px] text-muted">
                  {it.priceKzt.toLocaleString("ru-RU")} ₸ · {ITEM_STATUS_LABELS[it.status]}
                </div>
              </div>
              <AdminItemRowActions
                id={it.id}
                slug={it.slug}
                status={it.status}
                name={it.name}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
