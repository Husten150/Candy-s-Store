import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { slugify } from "@/lib/utils";
const schema = z.object({ storeName: z.string().trim().min(3).max(60), description: z.string().max(1000).optional() });
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid store details" }, { status: 400 });
  const existing = await prisma.vendor.findUnique({ where: { userId: session.user.id } });
  if (existing) return NextResponse.json({ error: "Vendor application already exists" }, { status: 409 });
  const base = slugify(parsed.data.storeName);
  const vendor = await prisma.vendor.create({ data: { userId: session.user.id, storeName: parsed.data.storeName, slug: `${base}-${Math.random().toString(36).slice(2,7)}`, description: parsed.data.description } });
  return NextResponse.json({ vendor }, { status: 201 });
}
