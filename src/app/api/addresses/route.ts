import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
const schema = z.object({
  recipient: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  line1: z.string().trim().min(4).max(180),
  line2: z.string().trim().max(180).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().max(20).optional()
});
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const addresses = await prisma.address.findMany({ where: { userId: session.user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json({ addresses });
}
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please provide a valid delivery address." }, { status: 400 });
  const address = await prisma.$transaction(async tx => {
    const count = await tx.address.count({ where: { userId: session.user.id } });
    return tx.address.create({ data: { ...parsed.data, userId: session.user.id, isDefault: count === 0 } });
  });
  return NextResponse.json({ address }, { status: 201 });
}
