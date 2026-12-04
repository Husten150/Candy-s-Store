import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { randomUUID } from "crypto";

const schema = z.object({ addressId: z.string().min(1), idempotencyKey: z.string().uuid(), customerNote: z.string().max(500).optional() });
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid checkout request" }, { status: 400 });
  const { addressId, idempotencyKey, customerNote } = parsed.data;
  const existing = await prisma.order.findUnique({ where: { idempotencyKey }, include: { payment: true } });
  if (existing) {
    if (existing.userId !== session.user.id) {
      return NextResponse.json({ error: "Idempotency key has already been used" }, { status: 409 });
    }
    return NextResponse.json({ order: existing });
  }
  const address = await prisma.address.findFirst({ where: { id: addressId, userId: session.user.id } });
  if (!address) return NextResponse.json({ error: "Choose a valid delivery address" }, { status: 400 });
  const cart = await prisma.cart.findUnique({ where: { userId: session.user.id }, include: { items: { include: { product: { include: { vendor: true } } } } } });
  if (!cart?.items.length) return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  const subtotal = cart.items.reduce((sum, item) => sum + item.product.priceKobo * item.quantity, 0);
  const shipping = 0; // Calculate by delivery zone before production.
  const total = subtotal + shipping;
  const orderNumber = `CND-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0,5).toUpperCase()}`;
  try {
    const order = await prisma.$transaction(async tx => {
      for (const item of cart.items) {
        const changed = await tx.product.updateMany({ where: { id: item.productId, status: "ACTIVE", stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
        if (!changed.count) throw new Error(`Insufficient stock for ${item.product.name}`);
      }
      const created = await tx.order.create({ data: {
        orderNumber, userId: session.user.id, addressId, subtotalKobo: subtotal, shippingKobo: shipping,
        totalKobo: total, idempotencyKey, customerNote,
        items: { create: cart.items.map(i => {
          const fee = Math.round(i.product.priceKobo * i.quantity * i.product.vendor.commissionBps / 10000);
          return { productId: i.productId, vendorId: i.product.vendorId, productName: i.product.name, unitPriceKobo: i.product.priceKobo, quantity: i.quantity, lineTotalKobo: i.product.priceKobo * i.quantity, platformFeeKobo: fee, vendorNetKobo: i.product.priceKobo * i.quantity - fee };
        }) }
      }});
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create order" }, { status: 409 });
  }
}
