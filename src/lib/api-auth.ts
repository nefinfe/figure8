import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "./db";
import { isAdminTgUserId, parseInitData, verifyInitData } from "./telegram";

export type ApiSession = {
  id: string;
  tgUserId: bigint;
  tgUsername: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  isAdmin: boolean;
};

const HEADER = "x-tg-init-data";

function devFallback(): ApiSession | null {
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

export async function getApiSession(req: NextRequest): Promise<ApiSession | null> {
  const initData = req.headers.get(HEADER);
  const botToken = process.env.BOT_TOKEN;

  if (!initData) return devFallback();
  if (!botToken) {
    if (process.env.NODE_ENV !== "production") return devFallback();
    return null;
  }
  if (!verifyInitData(initData, botToken)) return null;

  const parsed = parseInitData(initData);
  if (!parsed.user) return null;

  if (parsed.authDate) {
    const ageSec = Math.floor(Date.now() / 1000) - parsed.authDate;
    if (ageSec > 60 * 60 * 24) return null;
  }

  const tgUser = parsed.user;
  const dbUser = await prisma.user.upsert({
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
    id: dbUser.id,
    tgUserId: dbUser.tgUserId,
    tgUsername: dbUser.tgUsername,
    firstName: dbUser.firstName,
    lastName: dbUser.lastName,
    phone: dbUser.phone,
    isAdmin: isAdminTgUserId(dbUser.tgUserId),
  };
}

export async function requireApiUser(req: NextRequest): Promise<ApiSession | NextResponse> {
  const u = await getApiSession(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return u;
}

export async function requireApiAdmin(req: NextRequest): Promise<ApiSession | NextResponse> {
  const u = await getApiSession(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!u.isAdmin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return u;
}

export function isResponse(x: unknown): x is NextResponse {
  return x instanceof Response;
}
