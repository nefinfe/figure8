import crypto from "crypto";

export type TgInitUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
  photo_url?: string;
};

export type ParsedInitData = {
  user?: TgInitUser;
  authDate?: number;
  hash?: string;
  raw: Record<string, string>;
};

export function parseInitData(initData: string): ParsedInitData {
  const params = new URLSearchParams(initData);
  const raw: Record<string, string> = {};
  for (const [k, v] of params.entries()) raw[k] = v;
  let user: TgInitUser | undefined;
  if (raw.user) {
    try {
      user = JSON.parse(raw.user);
    } catch {
      user = undefined;
    }
  }
  return {
    user,
    authDate: raw.auth_date ? Number(raw.auth_date) : undefined,
    hash: raw.hash,
    raw,
  };
}

/**
 * Verify Telegram WebApp initData signature.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyInitData(initData: string, botToken: string): boolean {
  const parsed = parseInitData(initData);
  if (!parsed.hash) return false;

  const dataCheckString = Object.keys(parsed.raw)
    .filter((k) => k !== "hash")
    .sort()
    .map((k) => `${k}=${parsed.raw[k]}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const computed = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  return timingSafeEqHex(computed, parsed.hash);
}

function timingSafeEqHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

export function isAdminTgUserId(tgUserId: number | bigint): boolean {
  const ids = (process.env.ADMIN_TG_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const id = String(tgUserId);
  return ids.includes(id);
}
