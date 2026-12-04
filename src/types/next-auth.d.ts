import "next-auth";
declare module "next-auth" {
  interface Session { user: { id: string; role: "CUSTOMER" | "VENDOR" | "ADMIN" } & DefaultSession["user"] }
}
declare module "next-auth/jwt" { interface JWT { role?: string } }
import type { DefaultSession } from "next-auth";
