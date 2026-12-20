import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 text-muted-foreground">
      <Loader2 className="size-8 animate-spin text-neutral-600 mb-4" />
      <p className="text-sm">Loading dashboard...</p>
    </div>
  );
}
