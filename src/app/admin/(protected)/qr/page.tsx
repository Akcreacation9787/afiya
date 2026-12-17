import type { Metadata } from "next";
import { QrPanel } from "@/components/admin/qr-panel";

export const metadata: Metadata = { title: "QR Code" };
export const dynamic = "force-dynamic";

export default function AdminQrPage() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  return <QrPanel configuredUrl={configuredUrl} />;
}
