"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, LayoutDashboard, X, UserCheck } from "lucide-react";
import { authClient } from "@repo/auth/client";
import { Button } from "~/components/ui/button";

export function SessionToast() {
  const { data: session, isPending } = authClient.useSession();
  const [isVisible, setIsVisible] = useState(true);

  if (isPending || !session?.user || !isVisible) {
    return null;
  }

  const userDisplayName = session.user.name || session.user.email || "User";

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-[calc(100vw-3rem)] animate-in fade-in slide-in-from-bottom-6 duration-300">
      <div className="relative overflow-hidden rounded-2xl border border-[rgba(241,239,234,0.12)] border-t-[rgba(241,239,234,0.22)] bg-[#1A1E21] p-4 shadow-2xl backdrop-blur-2xl text-[#F1EFEA] space-y-3">
        <div className="flex items-start justify-between gap-3 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-[#D83A1E]" />
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F1EFEA]">
              <UserCheck className="size-3.5 text-[#D83A1E]" />
              <span>Active Session</span>
            </div>
          </div>

          <button
            onClick={() => setIsVisible(false)}
            className="text-[#9A9D96] hover:text-[#F1EFEA] transition-colors p-1 rounded-md hover:bg-[#22272B]"
            aria-label="Dismiss notification"
          >
            <X className="size-3.5" />
          </button>
        </div>

        <div className="space-y-1 relative z-10">
          <p className="text-xs text-[#9A9D96] leading-relaxed">
            Welcome back, <strong className="text-[#F1EFEA] font-semibold">{userDisplayName}</strong>
          </p>
          <p className="text-[11px] text-[#626660]">
            You&apos;re currently signed in. Jump straight to your workspace.
          </p>
        </div>

        <div className="pt-1 flex items-center gap-2 relative z-10">
          <Button
            size="sm"
            className="w-full h-8 bg-[#F1EFEA] text-[#0D0F10] hover:bg-[#FFFFFF] font-bold text-xs rounded-xl shadow-xs transition-all active:scale-[0.98]"
            asChild
          >
            <Link href="/dashboard">
              <LayoutDashboard className="size-3.5 mr-1.5 text-[#0D0F10]" />
              <span>Go to Dashboard</span>
              <ArrowRight className="size-3.5 ml-1.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
