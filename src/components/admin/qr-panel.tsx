"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, ExternalLink, FileCode2, Link2, QrCode, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { BRAND } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type QrPanelProps = {
  configuredUrl?: string;
};

async function copyValue(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

const subscribeToOrigin = () => () => {};

/** Reads window.location.origin after hydration without a setState-in-effect. */
function useBrowserOrigin(): string {
  return useSyncExternalStore(
    subscribeToOrigin,
    () => window.location.origin,
    () => "",
  );
}

export function QrPanel({ configuredUrl = "" }: QrPanelProps) {
  const origin = useBrowserOrigin();
  const [copied, setCopied] = useState(false);

  const baseUrl = (configuredUrl || origin).trim();
  const gameUrl = baseUrl ? (baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`) : "";
  const encoded = encodeURIComponent(gameUrl);
  const pngUrl = `/api/qr?format=png&url=${encoded}`;
  const svgUrl = `/api/qr?format=svg&url=${encoded}`;
  const pngDownloadUrl = `${pngUrl}&download=1`;
  const svgDownloadUrl = `${svgUrl}&download=1`;

  const handleCopy = async () => {
    if (!gameUrl) return;
    const ok = await copyValue(gameUrl);
    if (ok) {
      setCopied(true);
      toast.success("Game link copied!");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Could not copy the link. Select it and copy it manually.");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">Share the game</p>
        <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">
          QR code — Scan &amp; Play
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Place this QR code at your counter so customers can open the game on their phone. It points to your live game address, not a sample link.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        {/* QR poster preview */}
        <div className="relative">
          <div className="pointer-events-none absolute -inset-3 rounded-[2.5rem] bg-gold-400/20 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-[2rem] border-4 border-gold-500 bg-cream-50 p-5 text-center shadow-[0_22px_50px_rgba(15,63,45,0.14)] sm:p-7">
            <div className="bg-rangoli pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <div className="relative flex flex-col items-center">
              <BrandLogo href="" />
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-spice-500 px-4 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-cream-50 uppercase shadow-[0_3px_0_#7c141a]">
                <Smartphone className="size-3.5" aria-hidden="true" /> Scan &amp; Play
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[1.05] font-black text-forest-950 sm:text-4xl">
                🎡 SPIN &amp; WIN <span className="text-spice-600">GAME</span>
              </h2>
              <p className="font-tamil mt-2 text-sm font-semibold text-forest-700">
                ஸ்கேன் செய்து உடனே ஸ்பின் பண்ணுங்க!
              </p>

              <div className="relative mt-5 w-full max-w-[20rem] rounded-3xl border-2 border-forest-900/10 bg-white p-3 shadow-inner">
                {gameUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pngUrl}
                    alt={`QR code to open the Aafiya Snacks Spin and Win game at ${gameUrl}`}
                    width={1200}
                    height={1200}
                    className="aspect-square w-full rounded-2xl"
                  />
                ) : (
                  <div className="grid aspect-square w-full animate-pulse place-items-center rounded-2xl bg-cream-200 text-forest-700">
                    <QrCode className="size-16" aria-hidden="true" />
                  </div>
                )}
                <span className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full border-2 border-gold-500 bg-cream-50" aria-hidden="true" />
                <span className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full border-2 border-gold-500 bg-cream-50" aria-hidden="true" />
              </div>

              <p className="mt-4 text-[10px] font-extrabold tracking-[0.26em] text-muted-foreground uppercase">
                One customer • One spin only
              </p>
              <p className="mt-1.5 text-xs leading-relaxed font-semibold text-forest-900">
                {BRAND.addressLine1}, {BRAND.addressLine2}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {BRAND.phoneDisplay} • {BRAND.instagramHandle}
              </p>
            </div>
          </div>
        </div>

        {/* controls */}
        <div className="space-y-5">
          <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <QrCode className="size-5 text-spice-600" aria-hidden="true" /> Your game link
              </CardTitle>
              <CardDescription>
                {configuredUrl
                  ? "This address comes from NEXT_PUBLIC_APP_URL in your server environment."
                  : "This is the live address of this website, taken from your browser. Deploy the site on your public domain and open this page there to get the QR for that domain."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-gold-600/20 bg-white p-2 pl-3.5">
                <Link2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-mono text-xs font-bold text-forest-900 sm:text-sm" title={gameUrl}>
                  {gameUrl || "Loading live address..."}
                </span>
                <Button type="button" variant="outline" size="sm" onClick={() => void handleCopy()} disabled={!gameUrl} className="shrink-0">
                  {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button asChild variant="gold" size="lg" className="h-12 rounded-xl font-extrabold">
                  <a href={pngDownloadUrl} download="aafiya-snacks-spin-win-qr.png" aria-disabled={!gameUrl}>
                    <Download className="size-5" aria-hidden="true" /> Download PNG
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-12 rounded-xl font-bold">
                  <a href={svgDownloadUrl} download="aafiya-snacks-spin-win-qr.svg" aria-disabled={!gameUrl}>
                    <FileCode2 className="size-5" aria-hidden="true" /> Download SVG
                  </a>
                </Button>
              </div>

              <Button asChild variant="default" size="lg" className="h-12 w-full rounded-xl">
                <a href={gameUrl || "#"} target="_blank" rel="noopener noreferrer" aria-disabled={!gameUrl}>
                  <ExternalLink className="size-4" aria-hidden="true" /> Open the game
                </a>
              </Button>

              <div className="rounded-xl border border-spice-500/20 bg-spice-50 px-3.5 py-3 text-xs leading-relaxed font-semibold text-spice-700">
                Always test the QR with a phone camera before printing. If the address above shows localhost, the QR will open only on this computer.
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
            <CardHeader>
              <CardTitle className="text-xl">Where to use it</CardTitle>
              <CardDescription>Simple ways to get more customers spinning</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {[
                  { title: "Counter table tent", text: "Print the PNG at 8–10 cm wide and place it near the billing counter." },
                  { title: "Bills and packets", text: "Add the QR to your bill slips or snack packets so customers can play after shopping." },
                  { title: "WhatsApp and Instagram", text: "Share the game link or the PNG on your status and story." },
                  { title: "Store entrance", text: "Print the SVG for a large poster. SVG stays sharp at any size." },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3 rounded-xl border border-gold-600/15 bg-white/60 p-3.5">
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-forest-950">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
