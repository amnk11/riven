"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, MoreVertical } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export interface MobilePageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  backHref?: string;
  onBack?: () => void;
  parentContext?: {
    label: string;
    href?: string;
  };
  actions?: React.ReactNode;
  moreMenuItems?: React.ReactNode;
  className?: string;
}

export function MobilePageHeader({
  title,
  subtitle,
  badge,
  backHref,
  onBack,
  parentContext,
  actions,
  moreMenuItems,
  className = "",
}: MobilePageHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backHref) {
      router.push(backHref);
    } else {
      router.back();
    }
  };

  const hasBackAction = Boolean(backHref || onBack);

  return (
    <div
      className={`lg:hidden shrink-0 border-b border-[rgba(241,239,234,0.07)] bg-[#131618]/95 backdrop-blur-xl px-4 py-3 sticky top-0 z-20 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 min-w-0">
        {/* Left Side: Back action & Title context */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {hasBackAction && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="size-8 shrink-0 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] cursor-pointer"
              title="Go back"
            >
              <ArrowLeft className="size-4" />
              <span className="sr-only">Back</span>
            </Button>
          )}

          <div className="flex flex-col min-w-0 flex-1">
            {parentContext && (
              <div className="flex items-center gap-1 text-[11px] text-[#9A9D96] font-medium truncate mb-0.5">
                {parentContext.href ? (
                  <Link
                    href={parentContext.href}
                    className="hover:text-[#F1EFEA] hover:underline truncate"
                  >
                    {parentContext.label}
                  </Link>
                ) : (
                  <span className="truncate">{parentContext.label}</span>
                )}
                <ChevronRight className="size-3 text-[#626660] shrink-0" />
              </div>
            )}

            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-base font-bold tracking-tight text-[#F1EFEA] truncate leading-tight">
                {title}
              </h1>
              {badge && <div className="shrink-0">{badge}</div>}
            </div>

            {subtitle && (
              <p className="text-[11px] text-[#9A9D96] truncate mt-0.5 font-normal">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Primary Actions & More Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {actions}

          {moreMenuItems && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 rounded-xl border border-[rgba(241,239,234,0.08)] bg-[#22272B] text-[#F1EFEA] hover:bg-[#2A3035] cursor-pointer"
                  title="More actions"
                >
                  <MoreVertical className="size-4" />
                  <span className="sr-only">More options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-48 bg-[#1A1E21] border-[rgba(241,239,234,0.12)] text-[#F1EFEA] rounded-xl p-1.5 shadow-2xl backdrop-blur-2xl"
              >
                {moreMenuItems}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
