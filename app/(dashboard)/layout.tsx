// app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { DashboardHeader, DashboardTabs } from "@/components/dashboard/DashboardNav";
import { auth } from "@/lib/auth/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-dvh flex-col bg-muted">
      <DashboardHeader />
      <main className="page-width flex-1 pt-[clamp(1.5rem,4vw,3rem)] pb-12 has-[[data-wizard]]:py-6">
        {children}
      </main>
      <DashboardTabs />
    </div>
  );
}
