/**
 * Server-side helpers for sending Telegram messages from API routes.
 * We use plain HTTP calls to the Bot API rather than running a long-lived grammy instance,
 * so it works on Vercel serverless without state.
 */

const TG_API = "https://api.telegram.org";

type SendOpts = {
  parse_mode?: "HTML" | "MarkdownV2";
  disable_web_page_preview?: boolean;
  reply_markup?: unknown;
};

export async function tgSendMessage(
  chatId: number | bigint | string,
  text: string,
  opts: SendOpts = {}
): Promise<void> {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.warn("[bot] BOT_TOKEN not set, skipping send");
    return;
  }
  try {
    const res = await fetch(`${TG_API}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId.toString(),
        text,
        parse_mode: opts.parse_mode ?? "HTML",
        disable_web_page_preview: opts.disable_web_page_preview ?? true,
        reply_markup: opts.reply_markup,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error("[bot] sendMessage failed", res.status, body);
    }
  } catch (e) {
    console.error("[bot] sendMessage error", e);
  }
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function getAdminTgUserIds(): bigint[] {
  return (process.env.ADMIN_TG_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      try {
        return BigInt(s);
      } catch {
        return 0n;
      }
    })
    .filter((n) => n !== 0n);
}

export async function notifyAdminsNewOrder(args: {
  shortCode: string;
  buyerName: string;
  buyerPhone: string;
  buyerAddress: string;
  buyerComment?: string | null;
  buyerTgUsername?: string | null;
  totalKzt: number;
  items: Array<{ name: string; sizeLabel?: string | null; priceKzt: number }>;
  appUrl: string;
  orderId: string;
}): Promise<void> {
  const lines: string[] = [];
  lines.push(`<b>🟡 NEW ORDER ${escapeHtml(args.shortCode)}</b>`);
  lines.push(`<b>${escapeHtml(args.buyerName)}</b> · ${escapeHtml(args.buyerPhone)}`);
  if (args.buyerTgUsername) lines.push(`TG: @${escapeHtml(args.buyerTgUsername)}`);
  lines.push(`Адрес: ${escapeHtml(args.buyerAddress)}`);
  if (args.buyerComment) lines.push(`Комментарий: ${escapeHtml(args.buyerComment)}`);
  lines.push("");
  for (const i of args.items) {
    const size = i.sizeLabel ? ` · ${escapeHtml(i.sizeLabel)}` : "";
    lines.push(`• ${escapeHtml(i.name)}${size} — ${i.priceKzt.toLocaleString("ru-RU")} ₸`);
  }
  lines.push("");
  lines.push(`<b>Итого: ${args.totalKzt.toLocaleString("ru-RU")} ₸</b>`);
  lines.push("");
  lines.push(`<a href="${args.appUrl}/admin/orders/${args.orderId}">Открыть в админке</a>`);

  const text = lines.join("\n");
  for (const adminId of getAdminTgUserIds()) {
    await tgSendMessage(adminId, text);
  }
}

const STATUS_MESSAGES: Record<string, string> = {
  PAID: "✅ Оплата подтверждена. Заказываем у поставщика.",
  ORDERED: "📦 Заказ оформлен у поставщика. Ждём отправку.",
  IN_TRANSIT: "🚚 Заказ в пути.",
  DELIVERED: "🟢 Заказ доставлен. Спасибо!",
  CANCELLED: "🔴 Заказ отменён.",
};

export async function notifyBuyerStatusChange(args: {
  buyerTgUserId: bigint;
  shortCode: string;
  status: string;
  appUrl: string;
}): Promise<void> {
  const msg = STATUS_MESSAGES[args.status];
  if (!msg) return;
  const text =
    `<b>Заказ ${escapeHtml(args.shortCode)}</b>\n${msg}\n\n` +
    `<a href="${args.appUrl}/orders/${args.shortCode}">Открыть заказ</a>`;
  await tgSendMessage(args.buyerTgUserId, text);
}
