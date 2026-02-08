import { useAuth } from "@/hooks/useAuth";

export function WelcomePage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center pt-16">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Welcome</h1>
        <p className="text-neutral-500 text-lg">
          Hello, {user?.email ?? "there"}! Thanks for signing in.
        </p>
      </div>
    </div>
  );
}
