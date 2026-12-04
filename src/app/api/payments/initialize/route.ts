import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.PAYSTACK_SECRET_KEY || process.env.PAYSTACK_SECRET_KEY.includes("replace_me")) return NextResponse.json({ error: "Payment gateway is not configured" }, { status: 503 });
  const body = await req.json().catch(() => null) as { orderId?: string } | null;
  if (!body?.orderId) return NextResponse.json({ error: "orderId is required" }, { status: 400 });
  const order = await prisma.order.findFirst({ where: { id: body.orderId, userId: session.user.id }, include: { user: true, payment: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status !== "PENDING") return NextResponse.json({ error: "Order is not payable" }, { status: 409 });
  if (order.payment?.status === "SUCCESSFUL") return NextResponse.json({ error: "Order already paid" }, { status: 409 });
  const reference = order.payment?.reference ?? `candy_${randomUUID().replaceAll("-", "")}`;
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: order.user.email, amount: order.totalKobo, currency: "NGN", reference, callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/orders/${order.id}/payment`, metadata: { orderId: order.id, orderNumber: order.orderNumber } })
  });
  const data = await response.json();
  if (!response.ok || !data.status) return NextResponse.json({ error: data.message ?? "Unable to initialize payment" }, { status: 502 });
  await prisma.payment.upsert({
    where: { orderId: order.id },
    create: { orderId: order.id, reference, amountKobo: order.totalKobo, authorizationUrl: data.data.authorization_url, gatewayResponse: data.data },
    update: { reference, amountKobo: order.totalKobo, authorizationUrl: data.data.authorization_url, status: "INITIATED", gatewayResponse: data.data }
  });
  return NextResponse.json({ authorizationUrl: data.data.authorization_url, reference });
}
