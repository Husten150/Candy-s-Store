import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET ?? process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  const expected = createHmac("sha512", secret).update(raw).digest("hex");
  const a = Buffer.from(signature), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  const event = JSON.parse(raw) as { event?: string; data?: { reference?: string; amount?: number; currency?: string; status?: string } };
  if (event.event === "charge.success" && event.data?.reference) {
    const payment = await prisma.payment.findUnique({ where: { reference: event.data.reference }, include: { order: true } });
    if (payment && payment.amountKobo === event.data.amount && payment.currency === event.data.currency && event.data.status === "success") {
      await prisma.$transaction([
        prisma.payment.update({ where: { id: payment.id }, data: { status: "SUCCESSFUL", paidAt: new Date() } }),
        prisma.order.update({ where: { id: payment.orderId }, data: { status: "PAID" } })
      ]);
    }
  }
  return NextResponse.json({ received: true });
}
