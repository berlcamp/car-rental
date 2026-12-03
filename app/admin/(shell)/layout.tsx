import type { Metadata } from "next";
import { ShieldX } from "lucide-react";
import { signOut } from "@/app/actions/admin";
import { AdminTabBar } from "@/components/admin/nav";
import { EmptyState, Screen, TopBar } from "@/components/ui/screen";
import { buttonSm } from "@/components/ui/styles";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { isAdmin, user, supabase } = await requireAdmin();

  if (!isAdmin) {
    return (
      <Screen hero={<TopBar title="Admin" />}>
        <EmptyState
          icon={ShieldX}
          title="No admin access"
          action={
            <form action={signOut}>
              <button className={buttonSm}>Sign out</button>
            </form>
          }
        >
          {user.email} is signed in but isn&apos;t an admin of this car rental.
        </EmptyState>
      </Screen>
    );
  }

  const { count } = await supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "for_verification");

  return (
    <>
      {children}
      <AdminTabBar badge={count ?? 0} />
    </>
  );
}
