/**
 * Register or remove the Telegram bot webhook.
 *
 * Usage:
 *   tsx scripts/set-webhook.ts            # registers webhook to NEXT_PUBLIC_APP_URL/api/bot/webhook
 *   tsx scripts/set-webhook.ts --delete   # removes webhook
 *   tsx scripts/set-webhook.ts --info     # prints current webhook info
 */

const TG = "https://api.telegram.org";

async function main() {
  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.error("BOT_TOKEN env not set.");
    process.exit(1);
  }
  const args = new Set(process.argv.slice(2));

  if (args.has("--info")) {
    const r = await fetch(`${TG}/bot${token}/getWebhookInfo`);
    const j = await r.json();
    console.log(JSON.stringify(j, null, 2));
    return;
  }

  if (args.has("--delete")) {
    const r = await fetch(`${TG}/bot${token}/deleteWebhook?drop_pending_updates=true`, {
      method: "POST",
    });
    const j = await r.json();
    console.log(JSON.stringify(j, null, 2));
    return;
  }

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (!appUrl) {
    console.error("NEXT_PUBLIC_APP_URL not set.");
    process.exit(1);
  }
  const url = `${appUrl}/api/bot/webhook`;
  const secret = process.env.TG_WEBHOOK_SECRET || "";

  const r = await fetch(`${TG}/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      url,
      secret_token: secret || undefined,
      drop_pending_updates: true,
      allowed_updates: ["message", "callback_query"],
    }),
  });
  const j = await r.json();
  console.log(JSON.stringify(j, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
