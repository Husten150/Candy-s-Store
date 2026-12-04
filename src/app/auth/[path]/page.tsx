import { AuthView } from "@neondatabase/auth-ui";
import { authViewPaths } from "@neondatabase/auth-ui/server";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(authViewPaths).map((path) => ({ path }));
}

export default async function NeonAuthPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;

  return (
    <main className="container page">
      <div className="panel" style={{ maxWidth: 520, margin: "auto" }}>
        <AuthView path={path as (typeof authViewPaths)[keyof typeof authViewPaths]} />
      </div>
    </main>
  );
}
