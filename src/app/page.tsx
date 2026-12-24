import type { Metadata } from "next";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Gift,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Store,
  Ticket,
  Trophy,
} from "lucide-react";
import { BRAND, GAME } from "@/lib/brand";
import type { PublicGameConfig } from "@/lib/game-types";
import { FALLBACK_PRIZES, getPrizeImage, toPublicPrize } from "@/lib/prizes";
import { getPublicGameConfig } from "@/lib/game";
import { GameClient } from "@/components/game/game-client";
import { InstagramIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Aafiya Snacks | Spin & Win Game — Fresh & Tasty",
  description:
    "Spin the Aafiya Snacks 5-combo wheel and unlock Seed Combo Offer, Villages Combo, 50g Nuts Combo, 100g Nuts Combo, or Snacks Combo. One customer, one spin. Redeem at Sayalgudi Main Bazaar.",
};

async function loadGameConfig(): Promise<PublicGameConfig & { loadError: boolean }> {
  try {
    const config = await getPublicGameConfig();
    const hasWheel = config.prizes.length >= 2;
    return {
      prizes: hasWheel ? config.prizes.map(toPublicPrize) : FALLBACK_PRIZES,
      gameEnabled: config.gameEnabled && hasWheel,
      redemptionDays: config.redemptionDays,
      dbReady: hasWheel,
      loadError: !hasWheel,
    };
  } catch (error) {
    console.error("[home] Could not load game config:", error);
    return {
      prizes: FALLBACK_PRIZES,
      gameEnabled: false,
      redemptionDays: GAME.defaultRedemptionDays,
      dbReady: false,
      loadError: true,
    };
  }
}

const MARQUEE_ITEMS = [
  "Seed Combo Offer",
  "Villages Combo",
  "50g Nuts Combo",
  "100g Nuts Combo",
  "Snacks Combo",
  "Fresh & Tasty",
  "Spin & Win",
  "Sayalgudi",
];

const STEPS = [
  {
    icon: Phone,
    title: "Enter your mobile",
    tamil: "மொபைல் நம்பர் போடுங்க",
    text: "Type your 10-digit mobile number and accept the game rules.",
  },
  {
    icon: Sparkles,
    title: "Spin the wheel",
    tamil: "சக்கரத்தை சுற்றுங்க",
    text: "Press START SPIN and watch the wheel slow down on your prize.",
  },
  {
    icon: Ticket,
    title: "Get your coupon",
    tamil: "கூப்பனை பெறுங்க",
    text: "A winning spin creates a unique coupon code with a clear expiry date.",
  },
  {
    icon: Store,
    title: "Redeem at our store",
    tamil: "கடையில் பரிசை வாங்குங்க",
    text: "Show the code to our staff at the counter. They verify it and hand over your reward.",
  },
];

function PrizeShowcase({ prizes }: { prizes: PublicGameConfig["prizes"] }) {
  return (
    <section id="prizes" className="relative scroll-mt-24 overflow-hidden bg-forest-950 py-16 text-cream-50 sm:py-20">
      <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="pointer-events-none absolute top-0 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-gold-500/15 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-gold-300 uppercase">
            <Trophy className="size-3.5" aria-hidden="true" /> Prizes on the wheel
          </p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] font-black text-cream-50 sm:text-5xl">
            Prizes you can <span className="gold-text">win</span>
          </h2>
          <p className="font-tamil mt-3 text-base font-semibold text-gold-200 sm:text-lg">
            இன்றைய அட்டகாசமான பரிசுகள்
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cream-100/65 sm:text-base">
            Spin our 5-combo offer wheel. Every spin lands on one of our special Christmas &amp; New Year combo offers with your unique coupon.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {prizes.map((prize) => {
            const offerImage = getPrizeImage(prize.prizeKey);
            return (
              <article
                key={prize.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-cream-50/15 bg-cream-50/[0.06] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-400/50 hover:bg-cream-50/[0.1]"
              >
                {offerImage ? (
                  <div className="relative aspect-[9/10] w-full overflow-hidden bg-forest-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={offerImage}
                      alt={prize.name}
                      loading="lazy"
                      className="size-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2.5 right-2.5 rounded-full border border-gold-300/40 bg-forest-950/80 px-2.5 py-0.5 text-[9px] font-extrabold tracking-[0.12em] text-gold-300 uppercase backdrop-blur-sm">
                      Combo Offer
                    </span>
                  </div>
                ) : (
                  <div className="px-4 pt-4">
                    <span
                      className="grid size-14 place-items-center rounded-2xl text-[1.7rem] shadow-[0_10px_20px_rgba(0,0,0,0.25)] ring-2 ring-white/25 transition duration-300 group-hover:scale-110 sm:size-16 sm:text-3xl"
                      style={{ backgroundColor: prize.color }}
                      aria-hidden="true"
                    >
                      {prize.icon}
                    </span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-lg leading-tight font-bold text-cream-50">{prize.name}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-cream-100/70">{prize.description}</p>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-7 text-center text-xs font-medium text-cream-100/50">
          All 5 segments on the wheel are combo offers. One spin per mobile number.
        </p>
      </div>
    </section>
  );
}

function StoreSection() {
  return (
    <section id="store" className="relative scroll-mt-24 bg-paper-grain py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-spice-500/20 bg-spice-50 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-spice-700 uppercase">
            <MapPin className="size-3.5" aria-hidden="true" /> Visit the store
          </p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] font-black text-forest-950 sm:text-5xl">
            Come say hello at <span className="text-spice-600">Aafiya Snacks</span>
          </h2>
          <p className="font-tamil mt-3 text-base font-semibold text-forest-700 sm:text-lg">
            சாயல்குடி மெயின் பஜாரில், பூ மார்க்கெட் உள்ளே வாங்க!
          </p>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Your coupon is your ticket to a tasty reward. Visit us in Sayalgudi, show your code at the counter, and our staff will verify it on the spot.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <a
              href={BRAND.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 rounded-2xl border border-gold-600/20 bg-cream-50 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-md"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-700 text-cream-50">
                <MapPin className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10px] font-extrabold tracking-[0.18em] text-muted-foreground uppercase">Address</span>
                <span className="mt-1 block text-sm leading-snug font-bold text-forest-950">{BRAND.addressLine1}</span>
                <span className="block text-xs leading-relaxed text-muted-foreground">{BRAND.addressLine2}</span>
              </span>
            </a>

            <a
              href={BRAND.phoneHref}
              className="group flex items-start gap-3 rounded-2xl border border-gold-600/20 bg-cream-50 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500 hover:shadow-md"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-spice-500 text-cream-50">
                <Phone className="size-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-[10px] font-extrabold tracking-[0.18em] text-muted-foreground uppercase">Call us</span>
                <span className="mt-1 block text-sm leading-snug font-bold text-forest-950">{BRAND.phoneDisplay}</span>
                <span className="block text-xs leading-relaxed text-muted-foreground">For coupon or store help</span>
              </span>
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="default" size="lg">
              <a href={BRAND.mapUrl} target="_blank" rel="noopener noreferrer">
                <MapPin className="size-4" aria-hidden="true" /> Get directions
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href={BRAND.instagramUrl} target="_blank" rel="noopener noreferrer">
                <InstagramIcon className="size-4" /> {BRAND.instagramHandle}
              </a>
            </Button>
          </div>
        </div>

        {/* redemption card */}
        <div className="relative">
          <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gold-400/15 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border border-gold-400/35 bg-gradient-to-b from-forest-800 via-forest-900 to-forest-950 p-6 text-cream-50 shadow-2xl sm:p-8">
            <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold tracking-[0.24em] text-gold-300 uppercase">Reward pickup</p>
                <h3 className="mt-1 font-display text-2xl font-black sm:text-3xl">Your coupon, in 3 easy steps</h3>
              </div>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-400 text-forest-950 shadow-lg">
                <Gift className="size-6" aria-hidden="true" />
              </span>
            </div>

            <ol className="relative mt-6 space-y-4">
              {[
                { step: "1", title: "Show your coupon code", text: "Open the coupon on your phone and show the code to our staff." },
                { step: "2", title: "We verify it", text: "Staff check the code in our system and mark it as redeemed." },
                { step: "3", title: "Enjoy your reward", text: "Collect your discount, free snack, or gift at the counter." },
              ].map((item) => (
                <li key={item.step} className="flex gap-4 rounded-2xl border border-cream-50/10 bg-cream-50/[0.05] p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-400 font-display text-lg font-black text-forest-950">
                    {item.step}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-cream-50">{item.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-cream-100/65">{item.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 flex items-center gap-2 rounded-xl bg-spice-500/20 px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-spice-50 ring-1 ring-spice-400/30">
              <Clock className="size-4 shrink-0 text-gold-300" aria-hidden="true" />
              Redeem before the expiry date shown on your coupon. Each code works only once.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const config = await loadGameConfig();
  const terms = [
    {
      title: "One spin per customer",
      text: "Your mobile number is your game entry. Once a spin is recorded for a mobile number, that number cannot spin again.",
    },
    {
      title: "Valid mobile number",
      text: "Enter a valid 10-digit Indian mobile number and accept these rules before pressing START SPIN.",
    },
    {
      title: "The prize is chosen on our server",
      text: "A secure random draw on our server chooses the prize using the winning percentages set by the store. The wheel only reveals the result. Actions in the browser cannot change it.",
    },
    {
      title: "Unique coupon codes",
      text: "Each spin lands on one of our 5 combo offers and creates one unique coupon code.",
    },
    {
      title: "Redemption window",
      text: `Your coupon is valid for ${config.redemptionDays} day${config.redemptionDays === 1 ? "" : "s"} from the time of your spin, unless redeemed earlier. The exact expiry date is printed on the coupon.`,
    },
    {
      title: "How to collect your reward",
      text: "Redeem in person at Aafiya Snacks, Sayalgudi Main Bazaar, Inside Flower Market. Show the coupon code to our staff. Staff will verify the code before handing over the reward.",
    },
    {
      title: "One-time use only",
      text: "After our staff mark a coupon as redeemed, or after its expiry date, the code becomes invalid and cannot be used again.",
    },
    {
      title: "Prize conditions",
      text: "Combo offer coupons apply only to the exact combo shown on your coupon at Aafiya Snacks while stock lasts. Offers cannot be exchanged for cash.",
    },
    {
      title: "Staff verification is final",
      text: "Photos or screenshots do not replace staff verification. Aafiya Snacks may pause, change, or end the game and its prizes at any time.",
    },
    {
      title: "Your mobile number",
      text: "We collect your mobile number only to record your entry, enforce one spin per customer, and verify your reward. For any help, call +91 84280 91003.",
    },
  ];

  return (
    <div id="top" className="min-h-screen bg-forest-950">
      <SiteHeader />

      <main>
        {/* HERO + GAME */}
        <section className="relative overflow-hidden bg-gradient-to-b from-forest-900 via-forest-950 to-forest-950">
          <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-32 -right-24 size-[34rem] rounded-full bg-gold-500/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute top-1/2 -left-40 size-[28rem] -translate-y-1/2 rounded-full bg-forest-500/25 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-spice-500/10 blur-3xl" aria-hidden="true" />

          <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14 lg:pb-24">
            <div className="grid items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 xl:gap-12">
              {/* headline column */}
              <div className="relative text-center lg:text-left">
                <div className="pointer-events-none absolute -top-6 right-0 z-10 hidden rotate-6 rounded-2xl border-2 border-gold-500/60 bg-cream-50 px-4 py-3 text-left text-forest-950 shadow-[0_16px_30px_rgba(0,0,0,0.3)] xl:block animate-float-soft">
                  <p className="text-[9px] font-extrabold tracking-[0.2em] text-spice-600 uppercase">Seed combo</p>
                  <p className="mt-0.5 font-display text-xl font-black">🌱 ₹290 Offer</p>
                </div>
                <div className="pointer-events-none absolute bottom-24 -left-3 z-10 hidden -rotate-6 rounded-2xl border-2 border-gold-500/60 bg-spice-500 px-4 py-3 text-left text-cream-50 shadow-[0_16px_30px_rgba(0,0,0,0.3)] xl:block animate-float-soft [animation-delay:1.2s]">
                  <p className="text-[9px] font-extrabold tracking-[0.2em] text-gold-200 uppercase">100g nuts</p>
                  <p className="mt-0.5 font-display text-2xl font-black">₹600 Offer</p>
                </div>

                <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.18em] text-gold-200 uppercase">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Sayalgudi&apos;s own snack stop
                </p>

                <p className="mt-5 text-xs font-extrabold tracking-[0.34em] text-cream-100/60 uppercase sm:text-sm">
                  Aafiya Snacks presents
                </p>
                <h1 className="text-shadow-hero mt-1 font-display text-[2.9rem] leading-[0.95] font-black tracking-[-0.04em] text-cream-50 sm:text-7xl lg:text-[4.2rem] xl:text-[5rem]">
                  <span className="block">🎡 SPIN &amp; WIN</span>
                  <span className="gold-text mt-1 block text-[4.2rem] sm:text-[6.4rem] lg:text-[6.2rem] xl:text-[7.2rem]">
                    GAME
                  </span>
                </h1>

                <p className="font-tamil mx-auto mt-5 max-w-xl text-base leading-relaxed font-semibold text-gold-200 sm:text-lg lg:mx-0 lg:text-[1.3rem]">
                  {GAME.tamilHeadline}
                </p>

                <div className="mt-5 flex justify-center lg:justify-start">
                  <span className="inline-flex items-center gap-2 rounded-full bg-spice-500 px-4 py-2 text-[11px] font-extrabold tracking-[0.12em] text-cream-50 uppercase shadow-[0_4px_0_#7c141a] sm:text-xs">
                    <Ticket className="size-4" aria-hidden="true" />
                    {GAME.subheading}
                  </span>
                </div>

                <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-cream-100/75 sm:text-base lg:mx-0">
                  Fresh &amp; Tasty snacks, instant prizes. Play in seconds, win a reward, then collect it at our Sayalgudi store. No app, no signup — just your mobile number.
                </p>

                <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
                  <Button asChild variant="gold" size="xl" className="shine-sweep h-14 rounded-2xl px-8 text-base font-black tracking-wide uppercase">
                    <a href="#play">
                      <Sparkles className="size-5" aria-hidden="true" /> Play Now
                    </a>
                  </Button>
                  <Button asChild variant="ghost" size="xl" className="h-14 rounded-2xl border border-cream-50/25 bg-cream-50/5 px-7 font-bold text-cream-50 hover:border-gold-400 hover:bg-cream-50/10 hover:text-cream-50">
                    <a href="#prizes">
                      See Prizes <ArrowRight className="size-5" aria-hidden="true" />
                    </a>
                  </Button>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-bold text-cream-100/75 lg:justify-start">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="size-4 text-gold-300" aria-hidden="true" /> 100% free to play
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="size-4 text-gold-300" aria-hidden="true" /> Instant coupon
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="size-4 text-gold-300" aria-hidden="true" /> Takes 10 seconds
                  </span>
                </div>
              </div>

              {/* game column */}
              <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
                <GameClient config={config} />
              </div>
            </div>
          </div>
        </section>

        {/* MARQUEE STRIP */}
        <div className="relative z-10 -my-1 -rotate-[0.7deg] scale-[1.02] overflow-hidden border-y-2 border-forest-950 bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500 py-3" aria-hidden="true">
          <div className="animate-marquee flex items-center">
            {[0, 1].map((group) => (
              <div key={group} className="flex shrink-0 items-center">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
                  <span key={`${group}-${index}`} className="flex items-center">
                    <span className="px-4 font-display text-sm font-black tracking-[0.02em] text-forest-950 uppercase sm:px-6 sm:text-base">
                      {item}
                    </span>
                    <span className="text-spice-600">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* HOW TO PLAY */}
        <section id="how-to-play" className="relative scroll-mt-24 bg-paper-grain py-16 text-forest-950 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-spice-500/20 bg-spice-50 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-spice-700 uppercase">
                <Sparkles className="size-3.5" aria-hidden="true" /> How to play
              </p>
              <h2 className="mt-4 font-display text-4xl leading-[1.05] font-black sm:text-5xl">
                Four steps to a <span className="text-spice-600">tasty win</span>
              </h2>
              <p className="font-tamil mt-3 text-base font-semibold text-forest-700 sm:text-lg">
                எப்படி விளையாடுவது? ரொம்ப சுலபம்!
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.title}
                    className="group relative flex flex-col rounded-2xl border border-gold-600/15 bg-cream-50 p-5 shadow-[0_10px_30px_rgba(15,63,45,0.06)] transition duration-300 hover:-translate-y-1 hover:border-gold-500/50 hover:shadow-[0_18px_36px_rgba(15,63,45,0.1)] sm:p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-2xl bg-forest-700 text-gold-300 shadow-md transition duration-300 group-hover:scale-110">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-4xl font-black text-gold-500/35">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 font-display text-xl leading-tight font-bold">{step.title}</h3>
                    <p className="font-tamil mt-1 text-xs font-semibold text-gold-700">{step.tamil}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-2xl border border-forest-700/15 bg-forest-700 px-5 py-4 text-cream-50 shadow-lg sm:flex-row sm:px-6">
              <p className="flex items-center gap-2.5 text-center text-sm font-semibold sm:text-left">
                <CheckCircle2 className="size-5 shrink-0 text-gold-300" aria-hidden="true" />
                One spin per mobile number. The prize is picked securely on our server.
              </p>
              <Button asChild variant="gold" size="default" className="shrink-0">
                <a href="#play">
                  Spin Now <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>
        </section>

        <PrizeShowcase prizes={config.prizes} />

        <StoreSection />

        {/* TERMS */}
        <section id="terms" className="relative scroll-mt-24 bg-cream-100 py-16 text-forest-950 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-forest-700/15 bg-forest-50 px-3.5 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-forest-700 uppercase">
                  <ShieldCheck className="size-3.5" aria-hidden="true" /> The fine print
                </p>
                <h2 className="mt-4 font-display text-4xl leading-[1.05] font-black sm:text-5xl">
                  Game terms &amp; <span className="text-spice-600">redemption conditions</span>
                </h2>
                <p className="font-tamil mt-3 text-base font-semibold text-forest-700">
                  விதிமுறைகள் மற்றும் பரிசு பெறும் முறை
                </p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Please read these conditions before you play. Pressing START SPIN means you accept them.
                </p>

                <div className="mt-6 rounded-2xl border border-spice-500/20 bg-spice-50 p-5">
                  <p className="text-[10px] font-extrabold tracking-[0.2em] text-spice-700 uppercase">Quick reminder</p>
                  <ul className="mt-3 space-y-2.5 text-sm font-semibold text-forest-950">
                    <li className="flex gap-2.5">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-spice-500" aria-hidden="true" />
                      One spin per customer / mobile number.
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-spice-500" aria-hidden="true" />
                      Coupon valid for {config.redemptionDays} day{config.redemptionDays === 1 ? "" : "s"}; redeem at the store before expiry.
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-spice-500" aria-hidden="true" />
                      Redeemed or expired codes cannot be used again.
                    </li>
                    <li className="flex gap-2.5">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-spice-500" aria-hidden="true" />
                      Staff verification at the counter is required.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-[2rem] border border-gold-600/20 bg-cream-50 p-5 shadow-[0_16px_40px_rgba(15,63,45,0.07)] sm:p-8">
                <ol className="space-y-5">
                  {terms.map((term, index) => (
                    <li key={term.title} className="flex gap-4">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-forest-700 font-display text-sm font-black text-gold-300">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold tracking-[0.01em] text-forest-950 sm:text-[15px]">{term.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{term.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-7 flex flex-col items-start justify-between gap-3 rounded-2xl bg-forest-700 px-4 py-4 text-cream-50 sm:flex-row sm:items-center sm:px-5">
                  <p className="text-sm font-semibold">Still have a question about your coupon?</p>
                  <Button asChild variant="gold" size="default" className="shrink-0">
                    <a href={BRAND.phoneHref}>
                      <Phone className="size-4" aria-hidden="true" /> Call {BRAND.phoneDisplay}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
