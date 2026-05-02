"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState, useEffect } from "react";
import clsx from "clsx";
import { BrutalistButton } from "./primitives";

type Props = {
  brands: string[];
  sizes: string[];
};

export function CatalogFilters({ brands, sizes }: Props) {
  const router = useRouter();
  const pathname = usePathname() || "/catalog";
  const sp = useSearchParams();

  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState(sp.get("brand") ?? "");
  const [size, setSize] = useState(sp.get("size") ?? "");
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");

  useEffect(() => {
    setBrand(sp.get("brand") ?? "");
    setSize(sp.get("size") ?? "");
    setMin(sp.get("min") ?? "");
    setMax(sp.get("max") ?? "");
  }, [sp]);

  const apply = useCallback(() => {
    const params = new URLSearchParams();
    if (brand) params.set("brand", brand);
    if (size) params.set("size", size);
    if (min) params.set("min", min);
    if (max) params.set("max", max);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    setOpen(false);
  }, [brand, size, min, max, pathname, router]);

  const reset = useCallback(() => {
    setBrand("");
    setSize("");
    setMin("");
    setMax("");
    router.push(pathname);
    setOpen(false);
  }, [pathname, router]);

  const activeCount = [brand, size, min, max].filter(Boolean).length;

  return (
    <div className="border-b border-line">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 font-mono text-[11px] tracking-widest2 uppercase hover:bg-line/30"
      >
        <span>Фильтры {activeCount > 0 && `(${activeCount})`}</span>
        <span className="text-muted">{open ? "—" : "+"}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-4">
          <div>
            <div className="label-mono mb-2">Бренд</div>
            <div className="flex flex-wrap gap-2">
              <FilterChip active={!brand} onClick={() => setBrand("")}>
                Все
              </FilterChip>
              {brands.map((b) => (
                <FilterChip key={b} active={brand === b} onClick={() => setBrand(b)}>
                  {b}
                </FilterChip>
              ))}
            </div>
          </div>
          {sizes.length > 0 && (
            <div>
              <div className="label-mono mb-2">Размер</div>
              <div className="flex flex-wrap gap-2">
                <FilterChip active={!size} onClick={() => setSize("")}>
                  Все
                </FilterChip>
                {sizes.map((s) => (
                  <FilterChip key={s} active={size === s} onClick={() => setSize(s)}>
                    {s}
                  </FilterChip>
                ))}
              </div>
            </div>
          )}
          <div>
            <div className="label-mono mb-2">Цена, ₸</div>
            <div className="flex gap-2">
              <input
                inputMode="numeric"
                placeholder="от"
                value={min}
                onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
                className="brutal-input"
              />
              <input
                inputMode="numeric"
                placeholder="до"
                value={max}
                onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
                className="brutal-input"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <BrutalistButton variant="ghost" onClick={reset} block>
              СБРОС
            </BrutalistButton>
            <BrutalistButton variant="primary" onClick={apply} block>
              ПРИМЕНИТЬ
            </BrutalistButton>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest2 border transition-colors",
        active ? "border-accent bg-accent text-bg" : "border-line text-fg hover:border-fg"
      )}
    >
      {children}
    </button>
  );
}
