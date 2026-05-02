"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useCart } from "./CartProvider";
import { useTg } from "./TgProvider";
import { BrutalistButton } from "./primitives";
import { apiFetch } from "@/lib/api-client";

type Size = { label: string; available: boolean };

type Props = {
  itemId: string;
  slug: string;
  name: string;
  brand: string;
  priceKzt: number;
  photoUrl?: string;
  sizes: Size[];
  sold: boolean;
  initialFavorite: boolean;
};

export function ProductActions({
  itemId,
  slug,
  name,
  brand,
  priceKzt,
  photoUrl,
  sizes,
  sold,
  initialFavorite,
}: Props) {
  const cart = useCart();
  const { haptic, webApp, user } = useTg();
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    sizes.length === 1 ? sizes[0].label : undefined
  );
  const [favorite, setFavorite] = useState(initialFavorite);
  const [busy, setBusy] = useState(false);

  const inCart = cart.has(itemId, selectedSize);
  const needsSize = sizes.length > 1 && !selectedSize;

  const onAdd = () => {
    if (sold || needsSize) {
      haptic("error");
      return;
    }
    cart.add({
      itemId,
      slug,
      name,
      brand,
      priceKzt,
      photoUrl,
      sizeLabel: selectedSize,
    });
    haptic("success");
  };

  const onRemove = () => {
    cart.remove(itemId, selectedSize);
    haptic("light");
  };

  const onToggleFavorite = async () => {
    if (busy) return;
    setBusy(true);
    const next = !favorite;
    setFavorite(next);
    haptic("light");
    try {
      await apiFetch(`/api/favorites/${itemId}`, {
        method: next ? "POST" : "DELETE",
      });
    } catch {
      setFavorite(!next);
      haptic("error");
    } finally {
      setBusy(false);
    }
  };

  const onShare = () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/item/${slug}`;
    const text = `${brand} — ${name}`;
    const tgShare = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
    if (webApp?.openTelegramLink) {
      webApp.openTelegramLink(tgShare);
    } else {
      window.open(tgShare, "_blank");
    }
    haptic("light");
  };

  // MainButton integration
  useEffect(() => {
    const mb = webApp?.MainButton;
    if (!mb) return;
    if (sold) {
      mb.hide();
      return;
    }
    if (inCart) {
      mb.setParams({
        text: "ОФОРМИТЬ ЗАКАЗ",
        color: "#ffe600",
        text_color: "#0a0a0a",
        is_visible: true,
        is_active: true,
      });
    } else if (needsSize) {
      mb.setParams({
        text: "ВЫБЕРИТЕ РАЗМЕР",
        color: "#1f1f1f",
        text_color: "#7a7a7a",
        is_visible: true,
        is_active: false,
      });
    } else {
      mb.setParams({
        text: "ДОБАВИТЬ В КОРЗИНУ",
        color: "#f5f1e8",
        text_color: "#0a0a0a",
        is_visible: true,
        is_active: true,
      });
    }
    const handler = () => {
      if (inCart) {
        window.location.href = "/checkout";
      } else if (!needsSize) {
        onAdd();
      }
    };
    mb.onClick(handler);
    return () => {
      mb.offClick(handler);
      mb.hide();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webApp, inCart, sold, needsSize, selectedSize]);

  return (
    <div className="space-y-4">
      {sizes.length > 0 && (
        <div>
          <div className="label-mono mb-2">Размер</div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => {
              const disabled = !s.available;
              const active = selectedSize === s.label;
              return (
                <button
                  key={s.label}
                  disabled={disabled}
                  onClick={() => {
                    setSelectedSize(s.label);
                    haptic("selection" as never);
                  }}
                  className={clsx(
                    "min-w-[48px] px-3 py-2 font-mono text-sm border transition-colors",
                    disabled && "border-line text-muted line-through cursor-not-allowed",
                    !disabled && active && "border-accent bg-accent text-bg",
                    !disabled && !active && "border-fg text-fg hover:bg-fg hover:text-bg"
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {sold ? (
          <BrutalistButton variant="danger" block disabled>
            ПРОДАНО
          </BrutalistButton>
        ) : inCart ? (
          <>
            <BrutalistButton variant="ghost" onClick={onRemove}>
              УБРАТЬ
            </BrutalistButton>
            <BrutalistButton variant="accent" block onClick={() => (window.location.href = "/cart")}>
              В КОРЗИНЕ →
            </BrutalistButton>
          </>
        ) : (
          <BrutalistButton
            variant="primary"
            block
            disabled={needsSize}
            onClick={onAdd}
          >
            {needsSize ? "ВЫБЕРИТЕ РАЗМЕР" : "В КОРЗИНУ"}
          </BrutalistButton>
        )}
      </div>

      <div className="flex gap-2">
        <BrutalistButton
          variant={favorite ? "accent" : "ghost"}
          onClick={onToggleFavorite}
          block
          disabled={busy || !user}
        >
          {favorite ? "★ В ИЗБРАННОМ" : "☆ В ИЗБРАННОЕ"}
        </BrutalistButton>
        <BrutalistButton variant="ghost" onClick={onShare}>
          ПОДЕЛИТЬСЯ
        </BrutalistButton>
      </div>
    </div>
  );
}
