"use client";

import { ThemeToggle } from "./ThemeToggle";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Plus,
  LayoutDashboard,
  FileText,
  LayoutTemplate,
  Inbox,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  Menu,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@repo/auth/client";
import posthog from "posthog-js";
import { Button } from "~/components/ui/button";
import { CreateFormModal } from "~/components/form-builder/CreateFormModal";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Restore collapsed state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("riven_sidebar_collapsed");
    if (saved !== null) {
      setIsCollapsed(saved === "true");
    }
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("riven_sidebar_collapsed", String(next));
      return next;
    });
  };

  // Dynamic Session
  const { data: session } = authClient.useSession();
  const user = session?.user;

  // Avatar Fallback Logic
  const initialAvatar = user?.image && user.image.trim().length > 0 ? user.image : "/riven-logo.webp";
  const [imgSrc, setImgSrc] = useState(initialAvatar);

  useEffect(() => {
    if (user?.image && user.image.trim().length > 0) {
      setImgSrc(user.image);
    }
  }, [user?.image]);

  const handleLogout = async () => {
    await authClient.signOut();
    posthog.reset();
    router.push("/login");
  };

  const navItems: Array<{
    title: string;
    url: string;
    icon: LucideIcon;
    disabled?: boolean;
    badge?: string;
  }> = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Forms",
      url: "/dashboard/forms",
      icon: FileText,
    },
    {
      title: "Templates",
      url: "/dashboard/templates",
      icon: LayoutTemplate,
    },
    {
      title: "Submissions",
      url: "/dashboard/submissions",
      icon: Inbox,
    },
  ];

  return (
    <>
      {/* Mobile Top Navigation Header */}
      <div className="lg:hidden h-14 shrink-0 px-4 border-b border-border bg-card/90 backdrop-blur-2xl flex items-center justify-between z-30 w-full select-none">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="relative size-7 shrink-0 flex items-center justify-center p-0.5">
            <Image src="/riven-logo.webp" alt="Riven Logo" width={24} height={24} className="object-contain" />
          </div>
          <span className="text-base font-bold tracking-tight text-foreground">Riven</span>
        </Link>

        <div className="ml-auto mr-2"><ThemeToggle /></div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileMenuOpen(true)}
          className="size-9 rounded-xl border border-border bg-secondary text-muted-foreground hover:bg-muted hover:text-foreground"
          title="Open Menu"
        >
          <Menu className="size-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </div>

      {/* Mobile Navigation Drawer / Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" showCloseButton className="w-80 bg-card border-r border-border text-foreground p-4 flex flex-col justify-between">
          <div>
            <SheetHeader className="p-0 pb-4 border-b border-border text-left">
              <SheetTitle className="flex items-center gap-3">
                <div className="relative size-8 shrink-0 flex items-center justify-center p-0.5">
                  <Image src="/riven-logo.webp" alt="Riven Logo" width={26} height={26} className="object-contain" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-base font-bold text-foreground leading-tight">Riven</span>
                  <span className="text-[10px] text-muted-foreground font-medium">Workspace</span>
                </div>
              </SheetTitle>
            </SheetHeader>

            <div className="py-4">
              <Button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setCreateModalOpen(true);
                }}
                className="w-full h-11 px-4 rounded-xl bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-2 shadow-sm hover:bg-primary/90 active:scale-[0.98]"
              >
                <Plus className="size-4 shrink-0 text-primary-foreground" />
                <span>Create Form</span>
              </Button>
            </div>

            <nav className="space-y-1.5 pt-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = !item.disabled && (pathname === item.url || (item.url !== "/dashboard" && pathname.startsWith(item.url)));

                if (item.disabled) {
                  return (
                    <div
                      key={item.title}
                      className="flex items-center justify-between px-3.5 py-3 rounded-xl text-sm text-muted-foreground cursor-not-allowed opacity-60"
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.title}
                    href={item.url} aria-current={isActive ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm transition-all ${
                      isActive
                        ? "bg-muted text-foreground font-semibold border border-border"
                        : "text-muted-foreground font-medium hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    <Icon className={`size-4 shrink-0 ${isActive ? "text-foreground" : "text-muted-foreground"}`} />
                    <span>{item.title}</span>
                    {isActive && <span className="ml-auto size-1.5 rounded-full bg-studio-brand" />}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-secondary mb-2">
              <div className="relative size-9 rounded-xl overflow-hidden border border-border shrink-0 bg-muted flex items-center justify-center">
                <Image src={imgSrc} alt={user?.name || "User Avatar"} width={36} height={36} className="object-cover size-full" onError={() => setImgSrc("/riven-logo.webp")} />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs font-semibold text-foreground truncate">{user?.name || "User"}</span>
                <span className="text-[11px] text-muted-foreground truncate">{user?.email || "user@example.com"}</span>
              </div>
            </div>

            <Button
              variant="ghost"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full h-10 rounded-xl text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <LogOut className="size-4" />
              <span>Log out</span>
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar (Protected) */}
      <aside
        className={`${
          isCollapsed ? "w-16" : "w-64"
        } hidden lg:flex shrink-0 border-r border-border bg-card text-foreground flex-col h-screen select-none z-30 transition-all duration-300 ease-in-out`}
      >
        {/* 1. Brand Header & Hamburger Toggle */}
        <div className="p-3.5 border-b border-border flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 group overflow-hidden">
            <div className="relative size-8 shrink-0 flex items-center justify-center p-0.5">
              <Image
                src="/riven-logo.webp"
                alt="Riven Logo"
                width={28}
                height={28}
                className="object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-[16px] font-bold tracking-tight text-foreground leading-tight truncate">
                  Riven
                </span>
                <span className="text-[10px] text-muted-foreground font-medium tracking-wide">
                  Workspace
                </span>
              </div>
            )}
          </Link>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            className="size-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
          >
            {isCollapsed ? <PanelLeft className="size-4" /> : <PanelLeftClose className="size-4" />}
          </Button>
        </div>

        {/* 2. Primary Action Button */}
        <div className="p-3">
          <Button
            onClick={() => setCreateModalOpen(true)}
            title="Create Form"
            className={`${
              isCollapsed ? "size-10 p-0 rounded-xl" : "w-full h-10 px-3 rounded-xl"
            } bg-primary text-primary-foreground font-bold text-xs transition-all duration-300 ease-out shadow-sm hover:bg-primary/90 active:scale-[0.98] flex items-center justify-center gap-2`}
          >
            <Plus className="size-4 shrink-0 text-primary-foreground" />
            {!isCollapsed && <span>Create Form</span>}
          </Button>
        </div>

        {/* 3. Navigation Links */}
        <div className="px-2 py-2 space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              !item.disabled && (pathname === item.url || (item.url !== "/dashboard" && pathname.startsWith(item.url)));

            if (item.disabled) {
              return (
                <div
                  key={item.title}
                  title={isCollapsed ? `${item.title} (Coming Soon)` : undefined}
                  className={`flex items-center ${
                    isCollapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2.5"
                  } rounded-xl text-[14px] text-muted-foreground opacity-50 cursor-not-allowed select-none`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="size-4 shrink-0 text-muted-foreground" />
                    {!isCollapsed && <span>{item.title}</span>}
                  </div>
                  {!isCollapsed && item.badge && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-full bg-secondary text-muted-foreground border border-border uppercase">
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.title}
                href={item.url} aria-current={isActive ? "page" : undefined}
                title={isCollapsed ? item.title : undefined}
                className={`flex items-center gap-3 ${
                  isCollapsed ? "justify-center px-0 py-2.5 rounded-xl" : "px-3 py-2.5 rounded-xl"
                } text-[14px] transition-all duration-200 ease-out group relative ${
                  isActive
                    ? "bg-muted text-foreground font-semibold border border-border shadow-xs"
                    : "text-muted-foreground font-medium hover:text-foreground hover:bg-secondary hover:translate-x-0.5"
                }`}
              >
                <Icon
                  className={`size-4 shrink-0 transition-transform duration-200 ${
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground group-hover:scale-105"
                  }`}
                />
                {!isCollapsed && <span>{item.title}</span>}
                {isActive && !isCollapsed && (
                  <span className="ml-auto size-1.5 rounded-full bg-studio-brand" />
                )}
              </Link>
            );
          })}
        </div>

        <div className="px-2 pb-2">
          <ThemeToggle showLabel={!isCollapsed} />
        </div>
        {/* 4. User Profile Dock */}
        <div className="p-3 border-t border-border">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={`w-full flex items-center gap-3 ${
                  isCollapsed ? "justify-center p-2 rounded-xl" : "p-2.5 rounded-lg"
                } border border-border bg-secondary text-left hover:bg-muted hover:border-input transition-all duration-200 shadow-xs group`}
              >
                <div className="relative size-8 rounded-xl overflow-hidden border border-border shrink-0 bg-muted flex items-center justify-center">
                  <Image
                    src={imgSrc}
                    alt={user?.name || "User Avatar"}
                    width={32}
                    height={32}
                    className="object-cover size-full group-hover:scale-105 transition-transform duration-200"
                    onError={() => setImgSrc("/riven-logo.webp")}
                  />
                </div>

                {!isCollapsed && (
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[13px] font-semibold text-foreground truncate group-hover:text-foreground transition-colors">
                      {user?.name || "Authenticated User"}
                    </span>
                    <span className="text-[11.5px] text-muted-foreground truncate">
                      {user?.email || "user@example.com"}
                    </span>
                  </div>
                )}
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align={isCollapsed ? "start" : "end"}
              side="top"
              className="w-56 bg-secondary border-border text-foreground rounded-lg backdrop-blur-2xl p-1.5 mb-2 shadow-md z-50"
            >
              <div className="px-3 py-2.5 border-b border-border flex items-center gap-2.5">
                <div className="relative size-8 rounded-xl overflow-hidden border border-border shrink-0 bg-muted">
                  <Image
                    src={imgSrc}
                    alt={user?.name || "User Avatar"}
                    width={32}
                    height={32}
                    className="object-cover size-full"
                    onError={() => setImgSrc("/riven-logo.webp")}
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{user?.name || "User"}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                </div>
              </div>

              <DropdownMenuItem
                onClick={handleLogout}
                className="focus:bg-rose-500/15 text-rose-700 dark:text-rose-400 text-xs font-medium cursor-pointer rounded-xl py-2 mt-1"
              >
                <LogOut className="size-3.5 mr-2" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      <CreateFormModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSelectAI={() => router.push("/dashboard/forms?view=ai")}
      />
    </>
  );
}

