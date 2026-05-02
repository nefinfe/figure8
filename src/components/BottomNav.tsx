"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

const items = [
  { href: "/", label: "ГЛАВНАЯ", code: "00" },
  { href: "/catalog", label: "КАТАЛОГ", code: "01" },
  { href: "/cart", label: "КОРЗИНА", code: "02" },
  { href: "/profile", label: "Я", code: "03" },
];

export function BottomNav() {
  const pathname = usePathname() || "/";
  const cart = useCart();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-bg/95 backdrop-blur tg-safe-bottom">
      <ul className="grid grid-cols-4">
        {items.map((it) => {
          const active =
            it.href === "/"
              ? pathname === "/"
              : pathname === it.href || pathname.startsWith(it.href + "/");
          const showBadge = it.href === "/cart" && cart.count > 0;
          return (
            <li key={it.href} className="border-r border-line last:border-r-0">
              <Link
                href={it.href}
                className={`relative block py-3 text-center font-mono text-[10px] tracking-widest2 ${
                  active ? "text-accent" : "text-fg/70"
                }`}
              >
                <div className="opacity-60">{it.code}</div>
                <div className="mt-0.5">{it.label}</div>
                {showBadge && (
                  <span className="absolute top-1 right-3 bg-accent text-bg text-[9px] font-bold px-1 py-0.5 leading-none">
                    {cart.count}
                  </span>
                )}
                {active && (
                  <span className="absolute left-2 right-2 bottom-1 h-px bg-accent" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
