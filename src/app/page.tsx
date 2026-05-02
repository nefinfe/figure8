import { SectionTitle } from "@/components/primitives";
import { Hero, CategoryTiles } from "@/components/HomeBits";
import { ItemGrid, type ItemCardData } from "@/components/ItemCard";
import { listCatalogItems, getCategoriesWithCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [items, cats] = await Promise.all([
    listCatalogItems({ take: 6 }).catch(() => []),
    getCategoriesWithCounts().catch(() => []),
  ]);

  const cards: ItemCardData[] = items.map((it) => ({
    id: it.id,
    slug: it.slug,
    name: it.name,
    brand: it.brand,
    priceKzt: it.priceKzt,
    status: it.status,
    photoUrl: it.photos[0]?.url ?? null,
    tags: it.tags,
  }));

  return (
    <div>
      <Hero />

      <div className="px-4">
        <SectionTitle code="00 / NEW" title="НОВОЕ" />
      </div>
      <ItemGrid items={cards} />

      <div className="px-4">
        <SectionTitle code="00 / CATEGORIES" title="КАТЕГОРИИ" />
      </div>
      <CategoryTiles
        categories={
          cats.length
            ? cats
            : [
                { slug: "sk8", name: "SK8", count: 0 },
                { slug: "archive", name: "ARCHIVE", count: 0 },
                { slug: "streetwear", name: "STREETWEAR", count: 0 },
              ]
        }
      />

      <div className="px-4 py-10 border-t border-line text-center">
        <div className="font-display text-5xl text-fg/30">
          ВОСЕМЬ
        </div>
        <div className="font-mono text-[10px] text-muted tracking-widest2 mt-2">
          V8 // 2026 // KZ
        </div>
      </div>
    </div>
  );
}
