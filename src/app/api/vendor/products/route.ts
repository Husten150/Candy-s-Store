import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { slugify } from "@/lib/utils";
const schema = z.object({ name: z.string().min(3).max(120), description: z.string().min(10).max(5000), categoryId: z.string(), priceNaira: z.number().positive().max(100000000), stock: z.number().int().min(0).max(100000), images: z.array(z.string().url()).min(1).max(8) });
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const vendor = await prisma.vendor.findUnique({ where: { userId: session.user.id } });
  if (!vendor || vendor.status !== "APPROVED") return NextResponse.json({ error: "Approved vendor account required" }, { status: 403 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details", details: parsed.error.flatten() }, { status: 400 });
  const p = parsed.data;
  const product = await prisma.product.create({ data: {
    vendorId: vendor.id, categoryId: p.categoryId, name: p.name, description: p.description,
    slug: `${slugify(p.name)}-${Math.random().toString(36).slice(2,7)}`,
    priceKobo: Math.round(p.priceNaira * 100), stock: p.stock, images: p.images, status: "DRAFT"
  }});
  return NextResponse.json({ product }, { status: 201 });
}
