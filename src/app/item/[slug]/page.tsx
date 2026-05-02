import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductActions } from "@/components/ProductActions";
import { EtaBanner, PriceTag, StickerBadge } from "@/components/primitives";
import { TgBackButton } from "@/components/TgBackButton";
import { getItemBySlug, getFavoriteIdSet } from "@/lib/queries";
import { getSessionUser } from "@/lib/auth";
import { CATEGORY_LABELS, ITEM_STATUS_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ItemPage({
  params,
}: {
  params: { slug: string };
}) {
  const item = await getItemBySlug(params.slug).catch(() => null);
  if (!item) notFound();

  const session = await getSessionUser().catch(() => null);
  let favorite = false;
  if (session) {
    const favs = await getFavoriteIdSet(session.id).catch(() => new Set<string>());
    favorite = favs.has(item.id);
  }

  const sold = item.status !== "AVAILABLE";

  return (
    <div className="pb-8">
      <TgBackButton />
      <ProductGallery
        photos={item.photos.map((p) => ({ url: p.url }))}
        alt={item.name}
        sold={item.status === "SOLD_OUT"}
      />

      <EtaBanner etaText={item.etaText} />

      <div className="px-4 pt-4 space-y-4">
        <div>
          <div className="label-mono">{item.brand}</div>
          <h1 className="h-display text-4xl mt-1">{item.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {item.categories.map((c) => (
              <span
                key={c.id}
                className="font-mono text-[10px] tracking-widest2 uppercase border border-line px-2 py-1 text-muted"
              >
                {CATEGORY_LABELS[c.slug] ?? c.name}
              </span>
            ))}
            {item.tags.map((t) => (
              <StickerBadge key={t}>{t}</StickerBadge>
            ))}
            {sold && (
              <span className="font-mono text-[10px] tracking-widest2 uppercase border border-danger text-danger px-2 py-1">
                {ITEM_STATUS_LABELS[item.status]}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-t border-b border-line py-3">
          <div>
            <div className="label-mono">Цена</div>
            <PriceTag priceKzt={item.priceKzt} size="xl" showAll />
          </div>
        </div>

        <ProductActions
          itemId={item.id}
          slug={item.slug}
          name={item.name}
          brand={item.brand}
          priceKzt={item.priceKzt}
          photoUrl={item.photos[0]?.url}
          sizes={item.sizes.map((s) => ({ label: s.label, available: s.available }))}
          sold={sold}
          initialFavorite={favorite}
        />

        {item.description && (
          <section>
            <div className="label-mono mb-2">Описание</div>
            <p className="font-mono text-sm whitespace-pre-line text-fg/90">
              {item.description}
            </p>
          </section>
        )}

        {item.measurements && (
          <section>
            <div className="label-mono mb-2">Замеры</div>
            <p className="font-mono text-sm whitespace-pre-line text-fg/90">
              {item.measurements}
            </p>
          </section>
        )}

        <section className="grid grid-cols-2 gap-px bg-line border border-line">
          <Info label="Состояние" value={item.conditionTag === "new" ? "новое" : item.conditionTag} />
          <Info label="Доставка" value={item.etaText} />
        </section>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg p-3">
      <div className="label-mono">{label}</div>
      <div className="font-mono text-sm mt-1 uppercase">{value}</div>
    </div>
  );
}
