"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Currency, FxRates } from "@/lib/format";
import { formatPrice } from "@/lib/format";

type CurrencyCtx = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fx: FxRates;
  format: (priceKzt: number) => string;
};

const Ctx = createContext<CurrencyCtx | null>(null);

const STORAGE_KEY = "vosem.currency";

export function CurrencyProvider({
  children,
  initialFx,
}: {
  children: React.ReactNode;
  initialFx: FxRates;
}) {
  const [currency, setCurrencyState] = useState<Currency>("KZT");

  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === "KZT" || v === "RUB" || v === "USD") setCurrencyState(v);
    } catch {}
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {}
  }, []);

  const value = useMemo<CurrencyCtx>(() => {
    return {
      currency,
      setCurrency,
      fx: initialFx,
      format: (priceKzt: number) => formatPrice(priceKzt, currency, initialFx),
    };
  }, [currency, setCurrency, initialFx]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCurrency() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCurrency must be within CurrencyProvider");
  return c;
}
