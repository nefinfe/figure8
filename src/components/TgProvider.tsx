"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type TgWebApp = {
  initData: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      photo_url?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
    selectionChanged: () => void;
  };
  MainButton?: {
    text: string;
    color: string;
    textColor: string;
    isVisible: boolean;
    isActive: boolean;
    show: () => void;
    hide: () => void;
    enable: () => void;
    disable: () => void;
    setText: (text: string) => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
    setParams: (p: { text?: string; color?: string; text_color?: string; is_visible?: boolean; is_active?: boolean }) => void;
  };
  BackButton?: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  setHeaderColor?: (c: string) => void;
  setBackgroundColor?: (c: string) => void;
  themeParams?: Record<string, string>;
  colorScheme?: "light" | "dark";
  viewportHeight?: number;
  isExpanded?: boolean;
  openTelegramLink?: (url: string) => void;
  openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
  shareToStory?: (mediaUrl: string, params?: unknown) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

type TgUser = {
  id: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
};

type TgCtx = {
  initData: string | null;
  user: TgUser | null;
  isReady: boolean;
  isInTelegram: boolean;
  webApp: TgWebApp | null;
  haptic: (kind?: "light" | "medium" | "heavy" | "success" | "error" | "warning") => void;
};

const Ctx = createContext<TgCtx>({
  initData: null,
  user: null,
  isReady: false,
  isInTelegram: false,
  webApp: null,
  haptic: () => {},
});

export function TgProvider({ children }: { children: React.ReactNode }) {
  const [webApp, setWebApp] = useState<TgWebApp | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const tryInit = () => {
      const wa = window.Telegram?.WebApp;
      if (wa && typeof wa.ready === "function") {
        wa.ready();
        try {
          wa.expand();
        } catch {}
        try {
          wa.setHeaderColor?.("#0a0a0a");
          wa.setBackgroundColor?.("#0a0a0a");
        } catch {}
        if (!cancelled) {
          setWebApp(wa);
          setIsReady(true);
        }
        return;
      }
      attempts++;
      if (attempts < 20) {
        setTimeout(tryInit, 100);
      } else {
        if (!cancelled) setIsReady(true);
      }
    };
    tryInit();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<TgCtx>(() => {
    const u = webApp?.initDataUnsafe?.user;
    return {
      initData: webApp?.initData ?? null,
      user: u
        ? {
            id: u.id,
            username: u.username,
            firstName: u.first_name,
            lastName: u.last_name,
            photoUrl: u.photo_url,
          }
        : null,
      isReady,
      isInTelegram: !!webApp,
      webApp,
      haptic: (kind = "light") => {
        const hf = webApp?.HapticFeedback;
        if (!hf) return;
        try {
          if (kind === "success" || kind === "error" || kind === "warning") {
            hf.notificationOccurred(kind);
          } else {
            hf.impactOccurred(kind as "light" | "medium" | "heavy");
          }
        } catch {}
      },
    };
  }, [webApp, isReady]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTg() {
  return useContext(Ctx);
}
