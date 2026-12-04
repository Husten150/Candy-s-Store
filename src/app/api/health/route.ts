import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL),
    neonAuthBaseUrlConfigured: Boolean(process.env.NEON_AUTH_BASE_URL),
    neonAuthPublicUrlConfigured: Boolean(process.env.NEXT_PUBLIC_NEON_AUTH_URL),
    neonAuthCookieSecretConfigured: Boolean(process.env.NEON_AUTH_COOKIE_SECRET && process.env.NEON_AUTH_COOKIE_SECRET.length >= 32),
    appUrlConfigured: Boolean(process.env.NEXT_PUBLIC_APP_URL),
  };

  if (!checks.databaseUrlConfigured) {
    return NextResponse.json({ status: "degraded", checks, database: "DATABASE_URL is missing" }, { status: 503 });
  }

  if (!checks.neonAuthBaseUrlConfigured || !checks.neonAuthPublicUrlConfigured || !checks.neonAuthCookieSecretConfigured) {
    return NextResponse.json({ status: "degraded", checks, auth: "Neon Auth environment is incomplete" }, { status: 503 });
  }

  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", checks, database: "connected", auth: "environment configured" });
  } catch (error) {
    console.error("Health check database connection failed:", error);
    return NextResponse.json(
      { status: "degraded", checks, database: "connection failed; inspect server logs" },
      { status: 503 }
    );
  }
}
