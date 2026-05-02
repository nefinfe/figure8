import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireApiAdmin, isResponse } from "@/lib/api-auth";
import { ItemInputSchema } from "@/lib/item-schema";
import { updateItem } from "@/lib/item-mutations";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  let parsed;
  try {
    parsed = ItemInputSchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }
  try {
    const item = await updateItem(params.id, parsed);
    if (!item) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ id: item.id, slug: item.slug });
  } catch (e) {
    if ((e as Error).message === "not_found") {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    throw e;
  }
}

const PatchSchema = z.object({
  status: z.enum(["AVAILABLE", "SOLD_OUT", "HIDDEN"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  let body;
  try {
    body = PatchSchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }
  await prisma.item.update({
    where: { id: params.id },
    data: body,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  await prisma.item.delete({ where: { id: params.id } }).catch((e) => {
    console.error("[admin/items] delete failed", e);
  });
  return NextResponse.json({ ok: true });
}
