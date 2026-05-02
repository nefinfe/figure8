import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ItemEditor, type ItemEditorInitial } from "@/components/admin/ItemEditor";

export const dynamic = "force-dynamic";

export default async function EditItemPage({
  params,
}: {
  params: { id: string };
}) {
  const item = await prisma.item
    .findUnique({
      where: { id: params.id },
      include: {
        photos: { orderBy: { order: "asc" } },
        sizes: { orderBy: { order: "asc" } },
        categories: true,
      },
    })
    .catch(() => null);

  if (!item) notFound();

  const initial: ItemEditorInitial = {
    id: item.id,
    name: item.name,
    brand: item.brand,
    description: item.description ?? "",
    conditionTag: item.conditionTag,
    measurements: item.measurements ?? "",
    priceKzt: item.priceKzt,
    etaText: item.etaText,
    status: item.status,
    sourceUrl: item.sourceUrl ?? "",
    tags: item.tags,
    categories: item.categories.map((c) => c.slug),
    sizes: item.sizes.map((s) => ({ label: s.label, available: s.available })),
    photos: item.photos.map((p) => ({ url: p.url })),
  };

  return <ItemEditor initial={initial} />;
}
