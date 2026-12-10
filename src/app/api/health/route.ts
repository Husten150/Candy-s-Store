import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    firebaseProjectConfigured: Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
    firebaseAdminConfigured: Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON),
    appUrlConfigured: Boolean(process.env.NEXT_PUBLIC_APP_URL),
  };
  if (!checks.firebaseProjectConfigured || !checks.firebaseAdminConfigured) {
    return NextResponse.json({ status: "degraded", checks }, { status: 503 });
  }
  try {
    const { adminDb } = await import("@/lib/firebase/admin");
    await adminDb.listCollections();
    return NextResponse.json({ status: "ok", checks, database: "Firestore connected" });
  } catch (error) {
    console.error("Firebase health check failed:", error);
    return NextResponse.json({ status: "degraded", checks, database: "Firestore connection failed" }, { status: 503 });
  }
}
