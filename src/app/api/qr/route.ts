import { NextResponse } from "next/server";
import QRCode from "qrcode";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveGameUrl(request: Request): string | null {
  const requestUrl = new URL(request.url);
  const requested = requestUrl.searchParams.get("url")?.trim();
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const candidate = requested || configured || requestUrl.origin;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.toString().length > 500) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const gameUrl = resolveGameUrl(request);
  if (!gameUrl) {
    return NextResponse.json({ ok: false, error: "A valid http(s) game URL is required." }, { status: 400 });
  }

  const format = new URL(request.url).searchParams.get("format") === "svg" ? "svg" : "png";
  const download = new URL(request.url).searchParams.get("download") === "1";
  const filename = `aafiya-snacks-spin-win-qr.${format}`;
  const baseHeaders: Record<string, string> = {
    "Cache-Control": "no-store",
    ...(download ? { "Content-Disposition": `attachment; filename="${filename}"` } : {}),
  };

  try {
    if (format === "svg") {
      const svg = await QRCode.toString(gameUrl, {
        type: "svg",
        errorCorrectionLevel: "H",
        margin: 2,
        width: 1200,
        color: { dark: "#0B3224", light: "#FFF8E8" },
      });
      return new Response(svg, {
        headers: { ...baseHeaders, "Content-Type": "image/svg+xml; charset=utf-8" },
      });
    }

    const png = await QRCode.toBuffer(gameUrl, {
      type: "png",
      errorCorrectionLevel: "H",
      margin: 2,
      width: 1200,
      color: { dark: "#0B3224", light: "#FFF8E8" },
    });
    return new Response(new Uint8Array(png), {
      headers: { ...baseHeaders, "Content-Type": "image/png" },
    });
  } catch (error) {
    console.error("[api/qr] QR generation failed:", error);
    return NextResponse.json({ ok: false, error: "Could not generate the QR code." }, { status: 500 });
  }
}
