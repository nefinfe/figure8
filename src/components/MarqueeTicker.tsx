"use client";

export function MarqueeTicker({ text }: { text: string }) {
  const content = `${text}    ✱    `.repeat(8);
  return (
    <div className="overflow-hidden border-b border-line bg-bg/95 backdrop-blur sticky top-0 z-40">
      <div className="marquee animate-marquee py-2 text-fg/90 font-mono text-[11px] tracking-widest2 uppercase whitespace-nowrap">
        <span className="px-4">{content}</span>
        <span aria-hidden className="px-4">
          {content}
        </span>
      </div>
    </div>
  );
}
