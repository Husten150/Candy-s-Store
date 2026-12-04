import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
const schema = z.object({ status: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]) });
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid vendor status" }, { status: 400 });
  const { id } = await params;
  const vendor = await prisma.vendor.update({ where: { id }, data: { status: parsed.data.status } });
  return NextResponse.json({ vendor });
}
