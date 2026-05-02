import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser, isResponse } from "@/lib/api-auth";
import { notifyBuyerStatusChange } from "@/lib/bot";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  const session = await requireApiUser(req);
  if (isResponse(session)) return session;

  const order = await prisma.order.findUnique({
    where: { shortCode: params.shortCode },
    select: { id: true, userId: true, status: true, shortCode: true, user: { select: { tgUserId: true } } },
  });
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (order.userId !== session.id && !session.isAdmin) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (order.status !== "CREATED" && order.status !== "PAID") {
    return NextResponse.json({ error: "cannot_cancel" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED" },
    }),
    prisma.orderEvent.create({
      data: {
        orderId: order.id,
        status: "CANCELLED",
        note: session.isAdmin ? "Отменён администратором" : "Отменён покупателем",
      },
    }),
  ]);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  notifyBuyerStatusChange({
    buyerTgUserId: order.user.tgUserId,
    shortCode: order.shortCode,
    status: "CANCELLED",
    appUrl,
  }).catch(() => {});

  return NextResponse.json({ ok: true });
}
