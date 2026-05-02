import { NextResponse, type NextRequest } from "next/server";
import { getApiSession } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const s = await getApiSession(req);
  if (!s) return NextResponse.json({ user: null }, { status: 200 });
  return NextResponse.json({
    user: {
      id: s.id,
      tgUserId: s.tgUserId.toString(),
      tgUsername: s.tgUsername,
      firstName: s.firstName,
      lastName: s.lastName,
      phone: s.phone,
      isAdmin: s.isAdmin,
    },
  });
}
