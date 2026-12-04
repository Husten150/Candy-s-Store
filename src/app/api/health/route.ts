import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
    authSecretConfigured: Boolean(process.env.AUTH_SECRET),
    appUrlConfigured: Boolean(process.env.NEXT_PUBLIC_APP_URL)
  };

  if (!checks.databaseUrlConfigured) {
    return NextResponse.json({ status: "degraded", checks, database: "DATABASE_URL is missing" }, { status: 503 });
  }

  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", checks, database: "connected" });
  } catch (error) {
    console.error("Health check database connection failed:", error);
    return NextResponse.json(
      { status: "degraded", checks, database: "connection failed; inspect server logs" },
      { status: 503 }
    );
  }
}
