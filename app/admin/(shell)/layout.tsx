import type { Metadata } from "next";
import { LogOut, ShieldX } from "lucide-react";
import { signOut } from "@/app/actions/admin";
import { AdminTabBar } from "@/components/admin/nav";
import { EmptyState, Screen, TopBar } from "@/components/ui/screen";
import { buttonSm } from "@/components/ui/styles";
import { pendingCount, requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { isAdmin, user } = await requireAdmin();

  if (!isAdmin) {
    return (
      <Screen hero={<TopBar title="Admin" />}>
        <EmptyState
          icon={ShieldX}
          title="No admin access"
          action={
            <form action={signOut}>
              <button className={buttonSm}><LogOut className="size-4" /> Logout</button>
            </form>
          }
        >
          {user.email ?? "This account"} is signed in but isn&apos;t an admin of this car rental.
        </EmptyState>
      </Screen>
    );
  }

  const count = await pendingCount();

  return (
    <>
      {children}
      <AdminTabBar badge={count} />
    </>
  );
}
