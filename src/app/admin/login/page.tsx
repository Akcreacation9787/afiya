import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck, Sparkles, Ticket, Users } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  return (
    <main className="grid min-h-screen bg-paper-grain lg:grid-cols-[1.05fr_0.95fr]">
      {/* brand panel */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 p-10 text-cream-50 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-gold-500/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-spice-500/15 blur-3xl" aria-hidden="true" />

        <div className="relative">
          <BrandLogo variant="light" href="/" />
        </div>

        <div className="relative max-w-lg">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-gold-200 uppercase">
            <Sparkles className="size-3.5" aria-hidden="true" /> Store control room
          </p>
          <h1 className="mt-5 font-display text-4xl leading-[1.05] font-black xl:text-5xl">
            Run the wheel. <span className="gold-text">Delight every customer.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-cream-100/70">
            Manage prizes, check daily plays, verify coupon codes, and redeem rewards at the counter — all from one place.
          </p>

          <ul className="mt-8 space-y-3.5 text-sm font-semibold text-cream-100/85">
            <li className="flex items-center gap-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.05] px-4 py-3">
              <Ticket className="size-4 shrink-0 text-gold-300" aria-hidden="true" />
              Configure prize categories and winning percentages.
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.05] px-4 py-3">
              <ShieldCheck className="size-4 shrink-0 text-gold-300" aria-hidden="true" />
              Verify unique coupon codes before handing over any reward.
            </li>
            <li className="flex items-center gap-3 rounded-2xl border border-cream-50/10 bg-cream-50/[0.05] px-4 py-3">
              <Users className="size-4 shrink-0 text-gold-300" aria-hidden="true" />
              View customers, spin history, and daily game statistics.
            </li>
          </ul>
        </div>

        <p className="relative text-xs font-medium text-cream-100/45">
          {`© ${new Date().getFullYear()} Aafiya Snacks • Fresh & Tasty • Sayalgudi`}
        </p>
      </section>

      {/* login panel */}
      <section className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-9 lg:hidden">
            <BrandLogo />
          </div>

          <p className="inline-flex items-center gap-2 rounded-full border border-forest-700/15 bg-forest-50 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-forest-700 uppercase">
            <ShieldCheck className="size-3.5" aria-hidden="true" /> Staff access only
          </p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] font-black text-forest-950 sm:text-5xl">
            Admin <span className="text-spice-600">login</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sign in with your store admin account to manage the Spin &amp; Win game.
          </p>

          <div className="mt-7 rounded-[1.75rem] border border-gold-600/20 bg-cream-50 p-5 shadow-[0_18px_50px_rgba(15,63,45,0.1)] sm:p-7">
            <LoginForm />
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 text-xs font-semibold text-muted-foreground">
            <Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-spice-600">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Back to game
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-forest-600" aria-hidden="true" /> 8-hour secure session
            </span>
          </div>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground/80">
            Protected area for Aafiya Snacks staff. Unauthorised access is not permitted.
          </p>
        </div>
      </section>
    </main>
  );
}
