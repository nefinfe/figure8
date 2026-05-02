import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireApiAdmin, isResponse } from "@/lib/api-auth";
import { notifyBuyerStatusChange } from "@/lib/bot";

export const dynamic = "force-dynamic";

const Body = z.object({
  status: z.enum(["CREATED", "PAID", "ORDERED", "IN_TRANSIT", "DELIVERED", "CANCELLED"]),
  note: z.string().max(500).optional().nullable(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  let body;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    select: { id: true, shortCode: true, user: { select: { tgUserId: true } } },
  });
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });

  await prisma.$transaction([
    prisma.order.update({
      where: { id: params.id },
      data: { status: body.status },
    }),
    prisma.orderEvent.create({
      data: {
        orderId: params.id,
        status: body.status,
        note: body.note ?? null,
      },
    }),
  ]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  notifyBuyerStatusChange({
    buyerTgUserId: order.user.tgUserId,
    shortCode: order.shortCode,
    status: body.status,
    appUrl,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
