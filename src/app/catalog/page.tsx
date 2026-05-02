import { SectionTitle, CurrencyToggle } from "@/components/primitives";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ItemGrid, type ItemCardData } from "@/components/ItemCard";
import {
  listCatalogItems,
  getDistinctBrands,
  getDistinctSizes,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

type SP = { brand?: string; size?: string; min?: string; max?: string };

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SP;
}) {
  const sp = searchParams;
  const [items, brands, sizes] = await Promise.all([
    listCatalogItems({
      brand: sp.brand,
      size: sp.size,
      min: sp.min ? Number(sp.min) : undefined,
      max: sp.max ? Number(sp.max) : undefined,
      includeSold: true,
    }).catch(() => []),
    getDistinctBrands().catch(() => []),
    getDistinctSizes().catch(() => []),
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
      <div className="px-4">
        <SectionTitle
          code="01 / ALL"
          title="КАТАЛОГ"
          right={<CurrencyToggle />}
        />
      </div>
      <CatalogFilters brands={brands} sizes={sizes} />
      <ItemGrid items={cards} />
    </div>
  );
}
