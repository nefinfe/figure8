"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTg } from "./TgProvider";

export function TgBackButton({ href }: { href?: string }) {
  const { webApp } = useTg();
  const router = useRouter();

  useEffect(() => {
    const bb = webApp?.BackButton;
    if (!bb) return;
    const handler = () => {
      if (href) router.push(href);
      else router.back();
    };
    bb.show();
    bb.onClick(handler);
    return () => {
      bb.offClick(handler);
      bb.hide();
    };
  }, [webApp, href, router]);

  return null;
}
