import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.slice(0, 80);
  const category = searchParams.get("category");
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(category ? { category: { slug: category } } : {}) },
    include: { vendor: { select: { storeName: true, slug: true } }, category: { select: { name: true, slug: true } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 48
  });
  return NextResponse.json({ products });
}
