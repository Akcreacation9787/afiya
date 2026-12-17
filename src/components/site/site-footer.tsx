import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { InstagramIcon } from "@/components/icons";
import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-cream-100">
      <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.7fr_1fr]">
          <div>
            <BrandLogo variant="light" href="#top" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-100/65">
              Fresh &amp; Tasty snacks from the heart of Sayalgudi. Spin once, win a treat, and collect it at our store.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-gold-200">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              One customer • One spin
            </div>
          </div>

          <div>
            <p className="text-[11px] font-extrabold tracking-[0.24em] text-gold-400 uppercase">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-cream-100/75">
              <li><a href="#play" className="transition hover:text-gold-300">Spin &amp; Win Game</a></li>
              <li><a href="#how-to-play" className="transition hover:text-gold-300">How to Play</a></li>
              <li><a href="#prizes" className="transition hover:text-gold-300">Prizes</a></li>
              <li><a href="#store" className="transition hover:text-gold-300">Visit the Store</a></li>
              <li><a href="#terms" className="transition hover:text-gold-300">Terms &amp; Conditions</a></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-extrabold tracking-[0.24em] text-gold-400 uppercase">Visit us</p>
            <ul className="mt-4 space-y-3.5 text-sm text-cream-100/75">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
                <span>
                  {BRAND.addressLine1}
                  <br />
                  {BRAND.addressLine2}
                </span>
              </li>
              <li>
                <a href={BRAND.phoneHref} className="inline-flex items-center gap-3 font-semibold transition hover:text-gold-300">
                  <Phone className="size-4 shrink-0 text-gold-400" aria-hidden="true" />
                  {BRAND.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 font-semibold transition hover:text-gold-300"
                >
                  <InstagramIcon className="size-4 shrink-0 text-gold-400" />
                  {BRAND.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-cream-50/10 pt-6 text-center text-xs text-cream-100/50 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} {BRAND.name}. Fresh &amp; Tasty. All rights reserved.</p>
          <p>
            Store staff?{" "}
            <a href="/admin/login" className="font-bold text-gold-300 underline decoration-gold-400/40 underline-offset-4 transition hover:text-gold-200">
              Staff login
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
