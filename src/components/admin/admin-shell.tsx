"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  Gift,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  QrCode,
  Settings2,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Customers", href: "/admin/customers", icon: Users, exact: false },
  { label: "Spin History", href: "/admin/spins", icon: History, exact: false },
  { label: "Rewards", href: "/admin/rewards", icon: Gift, exact: false },
  { label: "Prizes & Rules", href: "/admin/prizes", icon: Settings2, exact: false },
  { label: "QR Code", href: "/admin/qr", icon: QrCode, exact: false },
];

type AdminShellProps = {
  admin: { name: string; email: string };
  children: ReactNode;
};

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {
      // Even if the request fails, send the user back to the login screen.
    }
    router.replace("/admin/login");
    router.refresh();
  };

  const currentItem = [...NAV_ITEMS].reverse().find((item) => isActive(item.href, item.exact));

  return (
    <div className="min-h-screen bg-cream-100 text-forest-950">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-hidden bg-gradient-to-b from-forest-900 via-forest-950 to-forest-950 text-cream-50 lg:flex">
        <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="relative flex h-[4.75rem] items-center border-b border-cream-50/10 px-6">
          <BrandLogo variant="light" href="/admin" />
        </div>

        <nav className="relative flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
          <p className="px-3 pb-2 text-[10px] font-extrabold tracking-[0.24em] text-gold-400 uppercase">Manage store</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition",
                  active
                    ? "bg-gold-400 text-forest-950 shadow-[0_6px_18px_rgba(0,0,0,0.25)]"
                    : "text-cream-100/70 hover:bg-cream-50/[0.07] hover:text-cream-50",
                )}
              >
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative border-t border-cream-50/10 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-cream-100/70 transition hover:bg-cream-50/[0.07] hover:text-gold-200"
          >
            <span className="inline-flex items-center gap-3">
              <ExternalLink className="size-4" aria-hidden="true" /> View game
            </span>
            <span className="text-[10px] font-bold tracking-wider text-gold-400 uppercase">Live</span>
          </Link>

          <div className="mt-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.05] p-3.5">
            <p className="truncate text-sm font-bold text-cream-50">{admin.name}</p>
            <p className="truncate text-[11px] text-cream-100/55">{admin.email}</p>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={signingOut}
              className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-cream-50/15 px-3 py-2 text-xs font-bold text-cream-100/80 transition hover:border-spice-400/50 hover:bg-spice-500/20 hover:text-cream-50 disabled:opacity-60"
            >
              {signingOut ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <LogOut className="size-3.5" aria-hidden="true" />}
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </aside>

      {/* top bar for mobile/tablet */}
      <header className="sticky top-0 z-30 border-b border-gold-600/20 bg-cream-50/95 shadow-[0_4px_20px_rgba(15,63,45,0.06)] backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <BrandLogo compact className="lg:hidden" />
          <div className="min-w-0">
            <p className="truncate font-display text-base leading-tight font-bold text-forest-950">
              {currentItem?.label ?? "Admin"}
            </p>
            <p className="text-[10px] font-bold tracking-[0.16em] text-muted-foreground uppercase">Admin console</p>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/"
              target="_blank"
              aria-label="Open the game in a new tab"
              className="grid size-10 place-items-center rounded-full text-forest-800 transition hover:bg-cream-200"
            >
              <ExternalLink className="size-[18px]" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={signingOut}
              aria-label="Sign out"
              className="grid size-10 cursor-pointer place-items-center rounded-full text-spice-600 transition hover:bg-spice-50 disabled:opacity-60"
            >
              {signingOut ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <LogOut className="size-[18px]" aria-hidden="true" />}
            </button>
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6" aria-label="Admin navigation mobile">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap transition",
                  active
                    ? "bg-forest-800 text-cream-50 shadow-sm"
                    : "bg-cream-200/70 text-forest-800 hover:bg-cream-300",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="lg:pl-64">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">{children}</div>
      </div>

    </div>
  );
}
