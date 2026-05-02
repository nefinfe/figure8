"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  itemId: string;
  slug: string;
  name: string;
  brand: string;
  priceKzt: number;
  photoUrl?: string;
  sizeLabel?: string;
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  totalKzt: number;
  add: (line: CartLine) => void;
  remove: (itemId: string, sizeLabel?: string) => void;
  clear: () => void;
  has: (itemId: string, sizeLabel?: string) => boolean;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "vosem.cart.v1";

function keyOf(itemId: string, sizeLabel?: string) {
  return `${itemId}::${sizeLabel ?? ""}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, hydrated]);

  const add = useCallback((line: CartLine) => {
    setLines((prev) => {
      const k = keyOf(line.itemId, line.sizeLabel);
      if (prev.some((l) => keyOf(l.itemId, l.sizeLabel) === k)) return prev;
      return [...prev, line];
    });
  }, []);

  const remove = useCallback((itemId: string, sizeLabel?: string) => {
    const k = keyOf(itemId, sizeLabel);
    setLines((prev) => prev.filter((l) => keyOf(l.itemId, l.sizeLabel) !== k));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const has = useCallback(
    (itemId: string, sizeLabel?: string) => {
      const k = keyOf(itemId, sizeLabel);
      return lines.some((l) => keyOf(l.itemId, l.sizeLabel) === k);
    },
    [lines]
  );

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.length,
      totalKzt: lines.reduce((s, l) => s + l.priceKzt, 0),
      add,
      remove,
      clear,
      has,
    }),
    [lines, add, remove, clear, has]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be within CartProvider");
  return c;
}
