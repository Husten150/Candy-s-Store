import { prisma } from "@/lib/prisma";
import { neonAuth } from "@/lib/auth/server";

/**
 * Expose a NextAuth-compatible session shape to the existing marketplace
 * routes while Neon Auth owns credentials, cookies and session validation.
 * The Prisma user is linked by email so existing orders and carts are retained.
 */
export async function auth() {
  const { data: session } = await neonAuth.getSession();
  const identity = session?.user;
  if (!identity?.email) return null;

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

  return {
    user: {
      id: appUser.id,
      name: appUser.name,
      email: appUser.email,
      image: appUser.image,
      role: appUser.role,
    },
    expires: session.session.expiresAt
      ? new Date(session.session.expiresAt).toISOString()
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
}

export const handlers = neonAuth.handler();
