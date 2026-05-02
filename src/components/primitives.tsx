"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ORDER_STATUS_LABELS } from "@/lib/format";

/* ---------------- BrutalistButton ---------------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
  block?: boolean;
};

export function BrutalistButton({
  variant = "secondary",
  size = "md",
  block,
  className,
  children,
  ...rest
}: BtnProps) {
  const sizes = {
    sm: "px-3 py-2 text-[10px] tracking-widest2",
    md: "px-4 py-3 text-[11px] tracking-widest2",
    lg: "px-5 py-4 text-[12px] tracking-widest2",
  } as const;
  const variants = {
    primary: "bg-fg text-bg border border-fg hover:bg-accent hover:border-accent hover:text-bg",
    accent: "bg-accent text-bg border border-accent hover:bg-fg hover:border-fg",
    secondary: "bg-transparent text-fg border border-fg hover:bg-fg hover:text-bg",
    ghost: "bg-transparent text-fg border border-line hover:border-fg",
    danger: "bg-transparent text-danger border border-danger hover:bg-danger hover:text-bg",
  } as const;

  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center font-mono uppercase font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed select-none",
        sizes[size],
        variants[variant],
        block && "w-full",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------------- PriceTag ---------------- */

import { useCurrency } from "./CurrencyProvider";
import { CURRENCY_SYMBOLS, convertFromKzt, formatCurrency } from "@/lib/format";

export function PriceTag({
  priceKzt,
  size = "md",
  showAll = false,
}: {
  priceKzt: number;
  size?: "sm" | "md" | "lg" | "xl";
  showAll?: boolean;
}) {
  const { currency, fx, format } = useCurrency();
  const sizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
    xl: "text-3xl",
  } as const;

  if (!showAll) {
    return <span className={clsx("font-mono font-bold", sizes[size])}>{format(priceKzt)}</span>;
  }

  const others = (["KZT", "RUB", "USD"] as const).filter((c) => c !== currency);
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={clsx("font-mono font-bold", sizes[size])}>{format(priceKzt)}</span>
      <span className="font-mono text-[10px] text-muted">
        {others
          .map((c) => formatCurrency(convertFromKzt(priceKzt, c, fx), c))
          .join(" / ")}
      </span>
    </span>
  );
}

/* ---------------- CurrencyToggle ---------------- */

export function CurrencyToggle() {
  const { currency, setCurrency } = useCurrency();
  const opts: Array<"KZT" | "RUB" | "USD"> = ["KZT", "RUB", "USD"];
  return (
    <div className="inline-flex border border-line">
      {opts.map((c) => (
        <button
          key={c}
          onClick={() => setCurrency(c)}
          className={clsx(
            "px-3 py-1 font-mono text-[10px] tracking-widest2 border-r border-line last:border-r-0 transition-colors",
            currency === c ? "bg-accent text-bg" : "text-fg/70 hover:text-fg"
          )}
        >
          {CURRENCY_SYMBOLS[c]} {c}
        </button>
      ))}
    </div>
  );
}

/* ---------------- EtaBanner ---------------- */

export function EtaBanner({ etaText }: { etaText: string }) {
  return (
    <div className="bg-accent text-bg font-mono text-[11px] tracking-widest2 uppercase font-bold px-3 py-2">
      Доставка: {etaText}
    </div>
  );
}

/* ---------------- SoldStamp ---------------- */

export function SoldStamp({ label = "SOLD" }: { label?: string }) {
  return (
    <div className="sold-stamp">
      <span>{label}</span>
    </div>
  );
}

/* ---------------- StickerBadge ---------------- */

export function StickerBadge({
  children,
  rotate = -3,
  color = "accent",
}: {
  children: ReactNode;
  rotate?: number;
  color?: "accent" | "fg" | "danger";
}) {
  const bg = color === "accent" ? "#ffe600" : color === "fg" ? "#f5f1e8" : "#ff3b30";
  const fg = "#0a0a0a";
  return (
    <span
      className="inline-block font-mono text-[10px] tracking-widest2 uppercase font-bold border border-bg"
      style={{
        background: bg,
        color: fg,
        padding: "3px 8px",
        transform: `rotate(${rotate}deg)`,
        boxShadow: "2px 2px 0 #0a0a0a",
      }}
    >
      {children}
    </span>
  );
}

/* ---------------- StatusTimeline ---------------- */

const STAGES = ["CREATED", "PAID", "ORDERED", "IN_TRANSIT", "DELIVERED"] as const;

export function StatusTimeline({
  status,
  events,
}: {
  status: string;
  events?: Array<{ status: string; createdAt: string | Date; note?: string | null }>;
}) {
  if (status === "CANCELLED") {
    return (
      <div className="border border-danger p-4">
        <div className="font-display text-2xl text-danger">ЗАКАЗ ОТМЕНЁН</div>
        <div className="font-mono text-[11px] text-muted mt-1">CANCELLED</div>
      </div>
    );
  }

  const currentIdx = STAGES.indexOf(status as (typeof STAGES)[number]);

  return (
    <ol className="relative">
      {STAGES.map((s, i) => {
        const done = i < currentIdx;
        const active = i === currentIdx;
        const ev = events?.find((e) => e.status === s);
        return (
          <li key={s} className="relative pl-8 pb-6 last:pb-0">
            <span
              className={clsx(
                "absolute left-0 top-1 w-4 h-4 border-2",
                done && "bg-fg border-fg",
                active && "bg-accent border-accent animate-flicker",
                !done && !active && "bg-bg border-line"
              )}
            />
            {i < STAGES.length - 1 && (
              <span
                className={clsx(
                  "absolute left-[7px] top-5 w-px h-[calc(100%-12px)]",
                  done ? "bg-fg" : "bg-line"
                )}
              />
            )}
            <div className="flex items-center justify-between gap-3">
              <div
                className={clsx(
                  "font-display text-xl uppercase",
                  active && "text-accent",
                  !active && !done && "text-muted",
                  done && "text-fg"
                )}
              >
                {ORDER_STATUS_LABELS[s]}
              </div>
              {ev && (
                <div className="font-mono text-[10px] text-muted">
                  {new Date(ev.createdAt).toLocaleString("ru-RU", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
            </div>
            {ev?.note && (
              <div className="font-mono text-[11px] text-muted mt-1">{ev.note}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- SectionTitle ---------------- */

export function SectionTitle({
  code,
  title,
  right,
}: {
  code?: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-3 pt-6 pb-3 border-b border-line">
      <div>
        {code && <div className="label-mono mb-1">{code}</div>}
        <h2 className="h-display text-3xl">{title}</h2>
      </div>
      {right}
    </div>
  );
}
