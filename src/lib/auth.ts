import { headers } from "next/headers";
import { prisma } from "./db";
import { isAdminTgUserId, parseInitData, verifyInitData } from "./telegram";

const HEADER_NAME = "x-tg-init-data";

export type SessionUser = {
  id: string;
  tgUserId: bigint;
  tgUsername: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  isAdmin: boolean;
};

function devFallbackUser(): SessionUser | null {
  if (process.env.DEV_BYPASS_TG_AUTH !== "1") return null;
  return {
    id: "dev-user",
    tgUserId: 1n,
    tgUsername: "dev",
    firstName: "Dev",
    lastName: null,
    phone: null,
    isAdmin: true,
  };
}

/** Read initData from request headers (set by client-side fetch helper). */
export function readInitDataFromHeaders(): string | null {
  const h = headers();
  return h.get(HEADER_NAME);
}

/**
 * Verify initData and upsert the user. Returns null if invalid.
 * Use this in API routes / server actions / RSC pages.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const initData = readInitDataFromHeaders();
  const botToken = process.env.BOT_TOKEN;

  if (!initData) return devFallbackUser();
  if (!botToken) {
    if (process.env.NODE_ENV !== "production") return devFallbackUser();
    return null;
  }

  if (!verifyInitData(initData, botToken)) return null;

  const parsed = parseInitData(initData);
  if (!parsed.user) return null;

  // Stale auth check: 24h
  if (parsed.authDate) {
    const ageSec = Math.floor(Date.now() / 1000) - parsed.authDate;
    if (ageSec > 60 * 60 * 24) return null;
  }

  const tgUser = parsed.user;
  const user = await prisma.user.upsert({
    where: { tgUserId: BigInt(tgUser.id) },
    create: {
      tgUserId: BigInt(tgUser.id),
      tgUsername: tgUser.username ?? null,
      firstName: tgUser.first_name ?? null,
      lastName: tgUser.last_name ?? null,
    },
    update: {
      tgUsername: tgUser.username ?? null,
      firstName: tgUser.first_name ?? null,
      lastName: tgUser.last_name ?? null,
    },
  });

  return {
    id: user.id,
    tgUserId: user.tgUserId,
    tgUsername: user.tgUsername,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    isAdmin: isAdminTgUserId(user.tgUserId),
  };
}

export async function requireUser(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) throw new Response("Unauthorized", { status: 401 });
  return u;
}

export async function requireAdmin(): Promise<SessionUser> {
  const u = await requireUser();
  if (!u.isAdmin) throw new Response("Forbidden", { status: 403 });
  return u;
}
