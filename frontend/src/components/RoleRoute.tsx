import { useAuth } from "@/hooks/useAuth";

interface RoleRouteProps {
  group: string;
  children: React.ReactNode;
}

export function RoleRoute({ group, children }: RoleRouteProps) {
  const { user } = useAuth();

  const hasAccess =
    user?.groups?.includes("admin") || user?.groups?.includes(group);

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Access Denied
          </h1>
          <p className="text-neutral-500 text-lg">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
