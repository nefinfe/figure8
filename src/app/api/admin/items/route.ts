import { NextResponse, type NextRequest } from "next/server";
import { requireApiAdmin, isResponse } from "@/lib/api-auth";
import { ItemInputSchema } from "@/lib/item-schema";
import { createItem } from "@/lib/item-mutations";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  let parsed;
  try {
    parsed = ItemInputSchema.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }
  const item = await createItem(parsed);
  return NextResponse.json({ id: item.id, slug: item.slug }, { status: 201 });
}
