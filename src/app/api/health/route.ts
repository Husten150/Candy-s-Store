import { NextResponse } from "next/server";
import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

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
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON!;
    const account = JSON.parse(raw);
    const app = getApps()[0] ?? initializeApp({ credential: cert({
      projectId: account.project_id,
      clientEmail: account.client_email,
      privateKey: account.private_key.replace(/\\n/g, "\n"),
    }), projectId: account.project_id });
    await getFirestore(app).collection("_health").doc("check").set({ checkedAt: new Date() });
    return NextResponse.json({ status: "ok", checks, database: "Firestore connected" });
  } catch (error) {
    console.error("Firebase health check failed:", error);
    return NextResponse.json({ status: "degraded", checks, database: "Firestore connection failed" }, { status: 503 });
  }
}
