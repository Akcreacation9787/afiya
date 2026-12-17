import { Badge } from "@/components/ui/badge";

type Status = "active" | "redeemed" | "expired" | null | undefined;

export function CouponStatusBadge({ status }: { status: Status }) {
  if (!status) {
    return <Badge variant="muted">No coupon</Badge>;
  }
  if (status === "active") {
    return <Badge variant="green">Active</Badge>;
  }
  if (status === "redeemed") {
    return <Badge variant="gold">Redeemed</Badge>;
  }
  return <Badge variant="red">Expired</Badge>;
}

export function prizeStatusLabel(isWin: boolean) {
  return isWin ? "Winning prize" : "No prize";
}
