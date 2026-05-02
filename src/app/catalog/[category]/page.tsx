import { notFound } from "next/navigation";
import { SectionTitle, CurrencyToggle } from "@/components/primitives";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ItemGrid, type ItemCardData } from "@/components/ItemCard";
import {
  listCatalogItems,
  getDistinctBrands,
  getDistinctSizes,
} from "@/lib/queries";
import { prisma } from "@/lib/db";
import { CATEGORY_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

type SP = { brand?: string; size?: string; min?: string; max?: string };

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { category: string };
  searchParams: SP;
}) {
  const cat = await prisma.category
    .findUnique({ where: { slug: params.category } })
    .catch(() => null);
  if (!cat) {
    // Permit virtual category if it has no DB row but is a known label
    if (!CATEGORY_LABELS[params.category]) notFound();
  }

  const [items, brands, sizes] = await Promise.all([
    listCatalogItems({
      category: params.category,
      brand: searchParams.brand,
      size: searchParams.size,
      min: searchParams.min ? Number(searchParams.min) : undefined,
      max: searchParams.max ? Number(searchParams.max) : undefined,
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

  const title = CATEGORY_LABELS[params.category] ?? cat?.name ?? params.category.toUpperCase();

  return (
    <div>
      <div className="px-4">
        <SectionTitle code={`01 / ${params.category.toUpperCase()}`} title={title} right={<CurrencyToggle />} />
      </div>
      <CatalogFilters brands={brands} sizes={sizes} />
      <ItemGrid items={cards} />
    </div>
  );
}
