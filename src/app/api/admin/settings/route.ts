import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireApiAdmin, isResponse } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

const Body = z.object({
  fxKztToRub: z.number().positive(),
  fxKztToUsd: z.number().positive(),
  marqueeText: z.string().min(1).max(500),
  contactsText: z.string().max(2000),
  termsText: z.string().max(4000),
});

export async function PUT(req: NextRequest) {
  const session = await requireApiAdmin(req);
  if (isResponse(session)) return session;

  let body;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    return NextResponse.json({ error: "bad_request", detail: String(e) }, { status: 400 });
  }

  await prisma.settings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...body },
    update: body,
  });
  return NextResponse.json({ ok: true });
}
