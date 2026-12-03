import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/components/admin/login-form";
import { Screen } from "@/components/ui/screen";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  return (
    <Screen
      hero={
        <>
          <div className="flex h-16 items-center">
            <Logo />
          </div>
          <p className="mt-6 text-2xl font-bold tracking-tight">Admin sign in</p>
          <p className="mt-1 text-sm text-blue-100">Manage bookings, fleet and payments.</p>
        </>
      }
    >
      <LoginForm initialError={error ? "Google sign-in failed. Please try again." : undefined} />
    </Screen>
  );
}
