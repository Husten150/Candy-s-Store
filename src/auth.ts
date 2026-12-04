import { prisma } from "@/lib/prisma";
import { neonAuth } from "@/lib/auth/server";

/**
 * Expose a NextAuth-compatible session shape to existing marketplace routes
 * while Neon Auth owns credentials, cookies and session validation.
 */
export async function auth() {
  const { data } = await neonAuth.getSession();
  if (!data?.user?.email) return null;
  const identity = data.user;

  const email = identity.email.toLowerCase();
  const name = identity.name?.trim() || email;
  const appUser = await prisma.user.upsert({
    where: { email },
    create: {
      id: identity.id,
      name,
      email,
      image: identity.image ?? null,
    },
    update: {
      name,
      ...(identity.image ? { image: identity.image } : {}),
    },
    select: { id: true, name: true, email: true, image: true, role: true },
  });

  const expiresAt = data.session?.expiresAt;
  return {
    user: {
      id: appUser.id,
      name: appUser.name,
      email: appUser.email,
      image: appUser.image,
      role: appUser.role,
    },
    expires: expiresAt
      ? new Date(expiresAt).toISOString()
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
}

export const handlers = neonAuth.handler();
