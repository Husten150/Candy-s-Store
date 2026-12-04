import type { Metadata } from "next";
import "@neondatabase/auth-ui/css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { NeonAuthProvider } from "@/components/neon-auth-provider";

export const metadata: Metadata = {
  title: "Candy Store — Shop Happy",
  description: "Discover delightful finds across fashion, electronics, beauty and home.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <NeonAuthProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </NeonAuthProvider>
      </body>
    </html>
  );
}
