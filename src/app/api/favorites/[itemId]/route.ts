import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser, isResponse } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: { itemId: string } }
) {
  const session = await requireApiUser(req);
  if (isResponse(session)) return session;

  const item = await prisma.item.findUnique({ where: { id: params.itemId }, select: { id: true } });
  if (!item) return NextResponse.json({ error: "not_found" }, { status: 404 });

  await prisma.favorite.upsert({
    where: { userId_itemId: { userId: session.id, itemId: item.id } },
    create: { userId: session.id, itemId: item.id },
    update: {},
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { itemId: string } }
) {
  const session = await requireApiUser(req);
  if (isResponse(session)) return session;

  await prisma.favorite.deleteMany({
    where: { userId: session.id, itemId: params.itemId },
  });
  return NextResponse.json({ ok: true });
}
