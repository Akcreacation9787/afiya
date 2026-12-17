"use client";

import { useState } from "react";
import { MapPin, Menu, Phone, Sparkles, X } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { InstagramIcon } from "@/components/icons";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "How to Play", href: "#how-to-play" },
  { label: "Prizes", href: "#prizes" },
  { label: "Store", href: "#store" },
  { label: "Terms", href: "#terms" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-40">
      {/* announcement bar */}
      <div className="bg-forest-950 text-gold-200">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-3 px-4 text-[10.5px] font-bold tracking-[0.08em] sm:px-6 sm:text-[11px] lg:px-8">
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-gold-400" aria-hidden="true" />
            <span className="truncate">Sayalgudi Main Bazaar • Inside Flower Market</span>
          </span>
          <span className="hidden shrink-0 items-center gap-1.5 text-cream-100/85 sm:flex">
            <Sparkles className="size-3 text-gold-400" aria-hidden="true" />
            Fresh &amp; Tasty
          </span>
          <a href={BRAND.phoneHref} className="flex shrink-0 items-center gap-1.5 transition hover:text-gold-100 sm:hidden">
            <Phone className="size-3" aria-hidden="true" />
            Call
          </a>
        </div>
      </div>

      {/* main navigation */}
      <div className="sticky top-0 z-40 border-b border-gold-500/20 bg-cream-50/95 shadow-[0_4px_24px_rgba(6,31,22,0.06)] backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.75rem] lg:px-8">
          <BrandLogo />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-bold text-forest-900/75 transition hover:text-spice-600"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button asChild variant="default" size="default" className="hidden h-11 bg-spice-500 px-6 font-extrabold text-cream-50 shadow-[0_5px_0_#961a20] hover:bg-spice-600 active:translate-y-[3px] active:shadow-[0_2px_0_#961a20] sm:inline-flex">
              <a href="#play">
                <Sparkles className="size-4" aria-hidden="true" />
                Play Now
              </a>
            </Button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="grid size-11 cursor-pointer place-items-center rounded-full border border-forest-900/15 bg-cream-100 text-forest-900 transition hover:bg-cream-200 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-menu" className="border-t border-gold-500/20 bg-cream-50 px-4 pt-3 pb-5 shadow-xl lg:hidden">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-xl px-2 py-3 text-base font-bold text-forest-900 transition hover:bg-cream-100"
                >
                  {link.label}
                  <span className="text-gold-600" aria-hidden="true">
                    →
                  </span>
                </a>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button asChild variant="gold" className="h-11">
                <a href="#play" onClick={() => setOpen(false)}>
                  <Sparkles className="size-4" aria-hidden="true" /> Play Now
                </a>
              </Button>
              <Button asChild variant="outline" className="h-11">
                <a href={BRAND.phoneHref}>
                  <Phone className="size-4" aria-hidden="true" /> Call Store
                </a>
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-gold-500/20 pt-3 text-xs font-semibold text-muted-foreground">
              <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-spice-600">
                <InstagramIcon className="size-3.5" /> {BRAND.instagramHandle}
              </a>
              <span>{BRAND.tagline}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
