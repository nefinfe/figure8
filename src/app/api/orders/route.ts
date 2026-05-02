import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireApiUser, isResponse } from "@/lib/api-auth";
import { makeShortCode } from "@/lib/format";
import { notifyAdminsNewOrder } from "@/lib/bot";

export const dynamic = "force-dynamic";

const Body = z.object({
  buyerName: z.string().min(2).max(120),
  buyerPhone: z.string().min(5).max(40),
  buyerAddress: z.string().min(5).max(500),
  buyerComment: z.string().max(1000).optional().nullable(),
  items: z
    .array(
      z.object({
        itemId: z.string(),
        sizeLabel: z.string().nullable().optional(),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: NextRequest) {
  const session = await requireApiUser(req);
  if (isResponse(session)) return session;

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }

  const itemIds = body.items.map((i) => i.itemId);
  const items = await prisma.item.findMany({
    where: { id: { in: itemIds } },
    select: { id: true, name: true, priceKzt: true, status: true },
  });
  const map = new Map(items.map((i) => [i.id, i]));
  for (const it of body.items) {
    const found = map.get(it.itemId);
    if (!found) {
      return NextResponse.json({ error: "item_not_found", itemId: it.itemId }, { status: 400 });
    }
    if (found.status !== "AVAILABLE") {
      return NextResponse.json({ error: "item_unavailable", itemId: it.itemId }, { status: 400 });
    }
  }

  const totalKzt = body.items.reduce((s, it) => s + (map.get(it.itemId)?.priceKzt ?? 0), 0);

  // ensure unique short code
  let shortCode = makeShortCode();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.order.findUnique({ where: { shortCode } });
    if (!exists) break;
    shortCode = makeShortCode();
  }

  // Save phone on user for next time
  await prisma.user.update({
    where: { id: session.id },
    data: { phone: body.buyerPhone },
  });

  const order = await prisma.order.create({
    data: {
      shortCode,
      userId: session.id,
      buyerName: body.buyerName,
      buyerPhone: body.buyerPhone,
      buyerAddress: body.buyerAddress,
      buyerComment: body.buyerComment ?? null,
      totalKzt,
      items: {
        create: body.items.map((it) => {
          const found = map.get(it.itemId)!;
          return {
            itemId: found.id,
            itemName: found.name,
            sizeLabel: it.sizeLabel ?? null,
            priceKzt: found.priceKzt,
          };
        }),
      },
      events: {
        create: [{ status: "CREATED", note: "Заказ создан" }],
      },
    },
    select: { id: true, shortCode: true },
  });

  // fire-and-forget admin notification
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (req.nextUrl.origin ?? "");
  notifyAdminsNewOrder({
    shortCode: order.shortCode,
    buyerName: body.buyerName,
    buyerPhone: body.buyerPhone,
    buyerAddress: body.buyerAddress,
    buyerComment: body.buyerComment,
    buyerTgUsername: session.tgUsername,
    totalKzt,
    items: body.items.map((it) => {
      const f = map.get(it.itemId)!;
      return { name: f.name, sizeLabel: it.sizeLabel ?? null, priceKzt: f.priceKzt };
    }),
    appUrl,
    orderId: order.id,
  }).catch((e) => console.error("[orders] notify error", e));

  return NextResponse.json({ id: order.id, shortCode: order.shortCode }, { status: 201 });
}
