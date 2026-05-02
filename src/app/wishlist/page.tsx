import { SectionTitle, CurrencyToggle } from "@/components/primitives";
import { ItemGrid, type ItemCardData } from "@/components/ItemCard";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await getSessionUser().catch(() => null);
  if (!session) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="font-display text-3xl text-muted">ОТКРОЙТЕ В TELEGRAM</div>
      </div>
    );
  }

  const favs = await prisma.favorite
    .findMany({
      where: { userId: session.id },
      orderBy: { createdAt: "desc" },
      include: {
        item: {
          include: {
            photos: { orderBy: { order: "asc" }, take: 1 },
          },
        },
      },
    })
    .catch(() => []);

  const cards: ItemCardData[] = favs
    .filter((f) => f.item)
    .map((f) => ({
      id: f.item.id,
      slug: f.item.slug,
      name: f.item.name,
      brand: f.item.brand,
      priceKzt: f.item.priceKzt,
      status: f.item.status,
      photoUrl: f.item.photos[0]?.url ?? null,
      tags: f.item.tags,
    }));

  return (
    <div>
      <div className="px-4">
        <SectionTitle code="05 / WISHLIST" title="ИЗБРАННОЕ" right={<CurrencyToggle />} />
      </div>
      <ItemGrid items={cards} />
    </div>
  );
}
