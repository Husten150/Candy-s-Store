import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cart = await prisma.cart.findUnique({ where: { userId: session.user.id }, include: { items: { include: { product: true } } } });
  return NextResponse.json({ cart });
}
const schema = z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20) });
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
  const product = await prisma.product.findFirst({ where: { id: parsed.data.productId, status: "ACTIVE" } });
  if (!product || product.stock < parsed.data.quantity) return NextResponse.json({ error: "Product unavailable or insufficient stock" }, { status: 409 });
  const cart = await prisma.cart.upsert({ where: { userId: session.user.id }, create: { userId: session.user.id }, update: {} });
  const item = await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
    create: { cartId: cart.id, productId: product.id, quantity: parsed.data.quantity },
    update: { quantity: { increment: parsed.data.quantity } }
  });
  return NextResponse.json({ item }, { status: 201 });
}
