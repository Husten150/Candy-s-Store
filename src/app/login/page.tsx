import Link from "next/link";
import { AuthView } from "@neondatabase/auth-ui";

export default function Login() {
  return (
    <main className="container page">
      <div className="panel" style={{ maxWidth: 500, margin: "auto" }}>
        <span className="eyebrow">WELCOME BACK</span>
        <h1 style={{ fontSize: 32 }}>Sign in to Candy Store</h1>
        <AuthView path="sign-in" />
        <p className="muted" style={{ marginTop: 12 }}>
          <Link href="/auth/forgot-password" style={{ color: "var(--orange)", fontWeight: 700 }}>
            Forgot your password?
          </Link>
        </p>
        <p className="muted">
          New to Candy Store?{" "}
          <Link href="/register" style={{ color: "var(--orange)" }}>
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}
