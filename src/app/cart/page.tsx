"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { BrutalistButton, PriceTag, SectionTitle, CurrencyToggle } from "@/components/primitives";
import { useTg } from "@/components/TgProvider";
import { useEffect } from "react";

export default function CartPage() {
  const cart = useCart();
  const { webApp, haptic } = useTg();

  useEffect(() => {
    const mb = webApp?.MainButton;
    if (!mb) return;
    if (cart.lines.length === 0) {
      mb.hide();
      return;
    }
    mb.setParams({
      text: "ОФОРМИТЬ",
      color: "#ffe600",
      text_color: "#0a0a0a",
      is_visible: true,
      is_active: true,
    });
    const handler = () => {
      window.location.href = "/checkout";
    };
    mb.onClick(handler);
    return () => {
      mb.offClick(handler);
      mb.hide();
    };
  }, [webApp, cart.lines.length]);

  return (
    <div className="px-4">
      <SectionTitle code="02 / CART" title="КОРЗИНА" right={<CurrencyToggle />} />

      {cart.lines.length === 0 ? (
        <div className="py-20 text-center">
          <div className="font-display text-4xl text-muted">ПУСТО</div>
          <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
            EMPTY CART
          </div>
          <Link href="/catalog" className="inline-block mt-6">
            <BrutalistButton variant="primary">К КАТАЛОГУ</BrutalistButton>
          </Link>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line border-y border-line">
            {cart.lines.map((l) => (
              <li
                key={l.itemId + (l.sizeLabel ?? "")}
                className="flex gap-3 py-3 items-start"
              >
                <Link
                  href={`/item/${l.slug}`}
                  className="shrink-0 w-20 aspect-[3/4] bg-line block"
                >
                  {l.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={l.photoUrl}
                      alt={l.name}
                      className="photo-treat w-full h-full object-cover"
                    />
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="label-mono">{l.brand}</div>
                  <Link href={`/item/${l.slug}`} className="block">
                    <div className="font-display text-lg uppercase leading-tight line-clamp-2">
                      {l.name}
                    </div>
                  </Link>
                  {l.sizeLabel && (
                    <div className="font-mono text-[11px] text-muted mt-1">
                      Размер: {l.sizeLabel}
                    </div>
                  )}
                  <div className="mt-1">
                    <PriceTag priceKzt={l.priceKzt} size="md" />
                  </div>
                </div>
                <button
                  onClick={() => {
                    cart.remove(l.itemId, l.sizeLabel);
                    haptic("light");
                  }}
                  className="font-mono text-[10px] tracking-widest2 uppercase text-muted hover:text-danger"
                >
                  УДАЛ.
                </button>
              </li>
            ))}
          </ul>

          <div className="py-4 flex items-center justify-between border-b border-line">
            <div className="label-mono">Итого</div>
            <PriceTag priceKzt={cart.totalKzt} size="xl" showAll />
          </div>

          <div className="py-6 space-y-3">
            <Link href="/checkout">
              <BrutalistButton variant="accent" block size="lg">
                ОФОРМИТЬ ЗАКАЗ
              </BrutalistButton>
            </Link>
            <BrutalistButton variant="ghost" block onClick={() => cart.clear()}>
              ОЧИСТИТЬ
            </BrutalistButton>
          </div>
        </>
      )}
    </div>
  );
}
