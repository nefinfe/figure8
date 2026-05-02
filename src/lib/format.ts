export type Currency = "KZT" | "RUB" | "USD";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  KZT: "₸",
  RUB: "₽",
  USD: "$",
};

export type FxRates = {
  fxKztToRub: number;
  fxKztToUsd: number;
};

export function convertFromKzt(priceKzt: number, currency: Currency, fx: FxRates): number {
  switch (currency) {
    case "KZT":
      return priceKzt;
    case "RUB":
      return priceKzt * fx.fxKztToRub;
    case "USD":
      return priceKzt * fx.fxKztToUsd;
  }
}

export function formatCurrency(value: number, currency: Currency): string {
  const symbol = CURRENCY_SYMBOLS[currency];
  let rounded: number;
  if (currency === "USD") {
    rounded = Math.round(value * 100) / 100;
    return `${symbol}${rounded.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  rounded = Math.round(value);
  const formatted = rounded.toLocaleString("ru-RU").replace(/,/g, " ");
  return `${formatted} ${symbol}`;
}

export function formatPrice(priceKzt: number, currency: Currency, fx: FxRates): string {
  return formatCurrency(convertFromKzt(priceKzt, currency, fx), currency);
}

export function makeShortCode(): string {
  // V8-XXXX where XXXX is 4 random A-Z0-9 chars (no 0/O/I/1 confusion)
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `V8-${s}`;
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z",
    и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
    с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "c", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  return input
    .toLowerCase()
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  CREATED: "Создан",
  PAID: "Оплачен",
  ORDERED: "Заказан",
  IN_TRANSIT: "В пути",
  DELIVERED: "Доставлен",
  CANCELLED: "Отменён",
};

export const ITEM_STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "В наличии",
  SOLD_OUT: "Продано",
  HIDDEN: "Скрыто",
};

export const CATEGORY_LABELS: Record<string, string> = {
  sk8: "SK8",
  archive: "ARCHIVE",
  streetwear: "STREETWEAR",
};
