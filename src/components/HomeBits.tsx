"use client";

import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/format";

export function Hero() {
  return (
    <section className="px-4 pt-6 pb-8 border-b border-line relative overflow-hidden">
      <div className="absolute -top-2 -left-2 text-[200px] leading-none font-display text-fg/5 select-none pointer-events-none">
        8
      </div>
      <div className="relative">
        <div className="label-mono">V8 // KZ // RESELL</div>
        <h1 className="h-display text-[64px] sm:text-[96px] mt-1 leading-[0.85]">
          ВОСЕМЬ
        </h1>
        <p className="font-mono text-[12px] text-muted mt-3 max-w-md">
          SK8 / ARCHIVE / STREETWEAR. Привозим под заказ из любых уголков мира.
          Доставка 2–4 недели.
        </p>
      </div>
    </section>
  );
}

export function CategoryTiles({
  categories,
}: {
  categories: { slug: string; name: string; count: number }[];
}) {
  return (
    <section className="grid grid-cols-1 gap-px bg-line">
      {categories.map((c, i) => (
        <Link
          key={c.slug}
          href={`/catalog/${c.slug}`}
          className="group relative bg-bg block px-4 py-8 border-l-4 border-transparent hover:border-accent transition-colors"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="label-mono">CATEGORY 0{i + 1}</div>
              <div className="h-display text-5xl mt-1">
                {CATEGORY_LABELS[c.slug] ?? c.name}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] text-muted">ITEMS</div>
              <div className="font-display text-3xl text-accent">{c.count}</div>
            </div>
          </div>
        </Link>
      ))}
    </section>
  );
}
