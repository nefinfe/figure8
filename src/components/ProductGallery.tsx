"use client";

import { useState } from "react";
import clsx from "clsx";
import { SoldStamp } from "./primitives";

export function ProductGallery({
  photos,
  alt,
  sold,
}: {
  photos: { url: string }[];
  alt: string;
  sold?: boolean;
}) {
  const [active, setActive] = useState(0);
  if (photos.length === 0) {
    return (
      <div className="aspect-[3/4] bg-line flex items-center justify-center text-muted font-mono text-xs">
        NO PHOTO
      </div>
    );
  }
  const current = photos[active] ?? photos[0];
  return (
    <div>
      <div className="relative aspect-[3/4] bg-line overflow-hidden border-b border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={alt}
          className="photo-treat w-full h-full object-cover"
        />
        {sold && <SoldStamp />}
      </div>
      {photos.length > 1 && (
        <div className="flex gap-px bg-line overflow-x-auto no-scrollbar">
          {photos.map((p, i) => (
            <button
              key={p.url + i}
              onClick={() => setActive(i)}
              className={clsx(
                "shrink-0 w-20 aspect-[3/4] bg-bg",
                i === active && "outline outline-2 outline-accent"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.url}
                alt=""
                className="photo-treat w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
