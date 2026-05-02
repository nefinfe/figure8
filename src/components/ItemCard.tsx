"use client";

import Link from "next/link";
import { PriceTag, StickerBadge, SoldStamp } from "./primitives";

export type ItemCardData = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  priceKzt: number;
  status: string;
  photoUrl: string | null;
  tags: string[];
};

export function ItemCard({ item }: { item: ItemCardData }) {
  const sold = item.status === "SOLD_OUT";
  const isNew = item.tags.includes("new") || item.tags.includes("drop");
  const isRare = item.tags.includes("rare") || item.tags.includes("1of1");

  return (
    <Link
      href={`/item/${item.slug}`}
      className="brutal-card group block relative no-underline text-fg"
    >
      <div className="relative aspect-[3/4] bg-line overflow-hidden">
        {item.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.photoUrl}
            alt={item.name}
            className="photo-treat w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted font-mono text-xs">
            NO IMG
          </div>
        )}
        {sold && <SoldStamp />}
        <div className="absolute top-2 left-2 flex flex-col gap-2 items-start">
          {isNew && <StickerBadge>NEW</StickerBadge>}
          {isRare && (
            <StickerBadge color="danger" rotate={4}>
              RARE
            </StickerBadge>
          )}
        </div>
      </div>
      <div className="p-3 border-t border-line">
        <div className="font-mono text-[10px] tracking-widest2 uppercase text-muted truncate">
          {item.brand}
        </div>
        <div className="font-display text-lg leading-tight uppercase mt-0.5 line-clamp-2 min-h-[2.4em]">
          {item.name}
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <PriceTag priceKzt={item.priceKzt} size="md" />
          {sold ? (
            <span className="font-mono text-[10px] text-danger uppercase tracking-widest2">
              продано
            </span>
          ) : (
            <span className="font-mono text-[10px] text-muted uppercase tracking-widest2">
              открыть →
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ItemGrid({ items }: { items: ItemCardData[] }) {
  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <div className="font-display text-3xl text-muted">ПУСТО</div>
        <div className="font-mono text-[11px] text-muted mt-2 tracking-widest2">
          NOTHING HERE YET
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-px bg-line">
      {items.map((it) => (
        <div key={it.id} className="bg-bg">
          <ItemCard item={it} />
        </div>
      ))}
    </div>
  );
}
