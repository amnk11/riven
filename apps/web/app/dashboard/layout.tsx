import { AppSidebar } from "~/components/app-sidebar";
import { auth } from "@repo/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  return (
    <div className="studio-workspace flex flex-col lg:flex-row h-dvh lg:h-screen w-full max-w-full overflow-hidden bg-background text-foreground selection:bg-secondary relative">
      <AppSidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-background relative z-10">
        {children}
      </div>
    </div>
  );
}
