import { NextResponse, type NextRequest } from "next/server";
import { Bot } from "grammy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TG_SECRET_HEADER = "x-telegram-bot-api-secret-token";

let botInstance: Bot | null = null;
let botInitialized = false;

async function getBot(): Promise<Bot | null> {
  const token = process.env.BOT_TOKEN;
  if (!token) return null;
  if (botInstance) return botInstance;

  const bot = new Bot(token);
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  const webAppKb = appUrl
    ? {
        inline_keyboard: [[{ text: "Открыть магазин", web_app: { url: appUrl } }]],
      }
    : undefined;

  bot.command("start", async (ctx) => {
    await ctx.reply("VOSEM // ВОСЕМЬ\nSK8 / ARCHIVE / STREETWEAR", {
      reply_markup: webAppKb,
    });
  });

  bot.command("menu", async (ctx) => {
    await ctx.reply("Меню", { reply_markup: webAppKb });
  });

  bot.command("help", async (ctx) => {
    await ctx.reply(
      "VOSEM — резерв и оплата через Kaspi.\n" +
        "Команды:\n/start — открыть магазин\n/menu — меню\n\n" +
        "Поддержка: напишите сюда в личку."
    );
  });

  if (!botInitialized) {
    await bot.init();
    botInitialized = true;
  }
  botInstance = bot;
  return bot;
}

export async function POST(req: NextRequest) {
  const bot = await getBot();
  if (!bot) {
    return NextResponse.json({ error: "bot_not_configured" }, { status: 503 });
  }

  const expectedSecret = process.env.TG_WEBHOOK_SECRET;
  if (expectedSecret) {
    const got = req.headers.get(TG_SECRET_HEADER);
    if (got !== expectedSecret) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
  }

  let update: Parameters<typeof bot.handleUpdate>[0];
  try {
    update = (await req.json()) as Parameters<typeof bot.handleUpdate>[0];
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  try {
    await bot.handleUpdate(update);
  } catch (e) {
    console.error("[bot webhook] error", e);
  }
  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({ ok: true, hint: "Bot webhook endpoint. POST only." });
}
