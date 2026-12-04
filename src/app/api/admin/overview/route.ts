import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const [users, vendors, pendingVendors, products, orders, revenue] = await Promise.all([
    prisma.user.count(), prisma.vendor.count(), prisma.vendor.count({ where: { status: "PENDING" } }),
    prisma.product.count(), prisma.order.count(), prisma.order.aggregate({ where: { status: { in: ["PAID","PROCESSING","SHIPPED","DELIVERED"] } }, _sum: { totalKobo: true } })
  ]);
  return NextResponse.json({ users, vendors, pendingVendors, products, orders, revenueKobo: revenue._sum.totalKobo ?? 0 });
}
