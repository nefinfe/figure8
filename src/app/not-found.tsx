import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-20 text-center">
      <div className="font-display text-[120px] leading-none text-accent">404</div>
      <div className="font-display text-2xl mt-2">НЕ НАЙДЕНО</div>
      <div className="font-mono text-[11px] text-muted tracking-widest2 mt-2">
        PAGE NOT FOUND
      </div>
      <Link
        href="/"
        className="inline-block mt-8 font-mono text-[11px] tracking-widest2 uppercase border border-fg px-4 py-3"
      >
        ← НА ГЛАВНУЮ
      </Link>
    </div>
  );
}
