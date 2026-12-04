import Link from "next/link";
import { AuthView } from "@neondatabase/auth-ui";

export default function Register() {
  return (
    <main className="container page">
      <div className="panel" style={{ maxWidth: 500, margin: "auto" }}>
        <span className="eyebrow">JOIN THE GOOD STUFF</span>
        <h1 style={{ fontSize: 32 }}>Create your account</h1>
        <AuthView path="sign-up" />
        <p className="muted">Already registered? <Link href="/login" style={{ color: "var(--orange)" }}>Sign in</Link></p>
      </div>
    </main>
  );
}
