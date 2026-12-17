"use client";

import { useState } from "react";
import { Loader2, Save, Settings2, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import type { GameSettingsView, PrizeView } from "@/lib/admin-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type PrizeRow = PrizeView & {
  weightPercent: string;
  saving: boolean;
};

type PrizeManagerProps = {
  initialPrizes: PrizeView[];
  initialSettings: GameSettingsView;
};

function basisPointsToPercent(weight: number): string {
  return String(Number((weight / 100).toFixed(2)));
}

function percentToBasisPoints(value: string): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(Math.min(100, parsed) * 100);
}

export function PrizeManager({ initialPrizes, initialSettings }: PrizeManagerProps) {
  const [rows, setRows] = useState<PrizeRow[]>(() =>
    initialPrizes.map((prize) => ({
      ...prize,
      weightPercent: basisPointsToPercent(prize.weight),
      saving: false,
    })),
  );
  const [settings, setSettings] = useState<GameSettingsView>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  const activeRows = rows.filter((row) => row.isActive);
  const totalBasisPoints = activeRows.reduce((sum, row) => sum + percentToBasisPoints(row.weightPercent), 0);
  const totalPercent = totalBasisPoints / 100;
  const totalIsHundred = Math.abs(totalPercent - 100) < 0.005;

  const updateRow = (id: number, patch: Partial<PrizeRow>) => {
    setRows((previous) => previous.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const saveRow = async (row: PrizeRow) => {
    const name = row.name.trim();
    const description = row.description.trim();
    const icon = row.icon.trim();

    if (name.length < 2) {
      toast.error("Prize name must be at least 2 characters.");
      return;
    }
    if (description.length < 2) {
      toast.error("Prize description must be at least 2 characters.");
      return;
    }
    if (!icon) {
      toast.error("Add an icon for this prize.");
      return;
    }

    updateRow(row.id, { saving: true });
    try {
      const response = await fetch(`/api/admin/prizes/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          icon,
          weight: percentToBasisPoints(row.weightPercent),
          isWin: row.isWin,
          isActive: row.isActive,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; prize?: PrizeView };
      if (!response.ok || !data?.ok || !data.prize) {
        throw new Error(data?.error ?? "Could not save this prize.");
      }

      const saved = data.prize;
      setRows((previous) =>
        previous.map((item) =>
          item.id === saved.id
            ? {
                ...item,
                ...saved,
                weightPercent: basisPointsToPercent(saved.weight),
                saving: false,
              }
            : item,
        ),
      );
      toast.success(`${saved.name} saved. New spins use these settings now.`);
    } catch (error) {
      updateRow(row.id, { saving: false });
      toast.error(error instanceof Error ? error.message : "Could not save this prize.");
    }
  };

  const saveSettings = async () => {
    const days = Number(settings.redemptionDays);
    if (!Number.isInteger(days) || days < 1 || days > 60) {
      toast.error("Coupon validity must be a whole number between 1 and 60 days.");
      return;
    }

    setSavingSettings(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameEnabled: settings.gameEnabled, redemptionDays: days }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; settings?: GameSettingsView };
      if (!response.ok || !data?.ok || !data.settings) {
        throw new Error(data?.error ?? "Could not save game settings.");
      }
      setSettings(data.settings);
      toast.success("Game settings saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save game settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-[11px] font-extrabold tracking-[0.22em] text-spice-600 uppercase">Game setup</p>
        <h1 className="mt-1.5 font-display text-3xl leading-tight font-black text-forest-950 sm:text-4xl">
          Prizes &amp; winning chances
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Edit what customers see on the wheel and set how often each prize should win. The server uses these weights to choose every new result. Changes do not affect past spins or coupons that were already issued.
        </p>
      </div>

      {/* game controls */}
      <Card className="mb-5 rounded-2xl border-gold-600/15 bg-cream-50 shadow-[0_10px_30px_rgba(15,63,45,0.05)]">
        <CardContent className="p-5">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start lg:gap-8">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-forest-700 text-gold-300">
                  <Settings2 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-lg leading-tight font-bold text-forest-950">Game controls</p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                    Pause new spins instantly, or change the coupon validity for future wins.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-gold-600/15 bg-cream-100/60 px-3.5 py-3">
                <Switch
                  id="game-enabled"
                  checked={settings.gameEnabled}
                  onCheckedChange={(checked) => setSettings((current) => ({ ...current, gameEnabled: checked }))}
                  aria-label="Game is live"
                />
                <div>
                  <Label htmlFor="game-enabled" className="text-sm font-bold text-forest-950">
                    {settings.gameEnabled ? "Game is live" : "Game is paused"}
                  </Label>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {settings.gameEnabled ? "Customers can start new spins." : "New spins are blocked until you turn this back on."}
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="redemption-days" className="text-xs font-bold text-forest-950">
                  Coupon validity (days)
                </Label>
                <Input
                  id="redemption-days"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  value={settings.redemptionDays}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, redemptionDays: Number.parseInt(event.target.value || "0", 10) || 0 }))
                  }
                  className="mt-1.5 h-10 w-28 bg-white font-bold"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">Used for new coupons only.</p>
              </div>
            </div>

            <Button
              type="button"
              variant="default"
              onClick={() => void saveSettings()}
              disabled={savingSettings}
              className="w-fit shrink-0"
            >
              {savingSettings ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Saving...
                </>
              ) : (
                <>
                  <Save className="size-4" aria-hidden="true" /> Save settings
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* probability summary */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-gold-600/20 bg-cream-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.14em] text-muted-foreground uppercase">Total active weight</p>
            <p className={cn("font-display text-3xl leading-tight font-black", totalIsHundred ? "text-forest-800" : "text-spice-600")}>
              {totalPercent.toFixed(2)}%
            </p>
          </div>
          <div className="h-10 w-px bg-gold-600/20" aria-hidden="true" />
          <p className="text-xs font-semibold text-forest-900">
            {activeRows.length} of {rows.length} segments active
          </p>
        </div>
        <p className="flex max-w-2xl items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          {totalIsHundred ? (
            <>
              <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-forest-100 text-[10px] font-black text-forest-700">✓</span>
              Weights add up to 100%. The entered weight is the actual winning chance for each active prize.
            </>
          ) : (
            <>
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-spice-600" aria-hidden="true" />
              <span>
                Active weights add up to {totalPercent.toFixed(2)}%, not 100%. The server scales them to the total, so use the &ldquo;Actual chance&rdquo; shown on each prize. Set them to add up to 100% for exact percentages.
              </span>
            </>
          )}
        </p>
      </div>

      {/* prize list */}
      <div className="space-y-4">
        {rows.map((row, index) => {
          const weightBasisPoints = percentToBasisPoints(row.weightPercent);
          const actualChance = row.isActive && totalBasisPoints > 0 ? (weightBasisPoints / totalBasisPoints) * 100 : 0;

          return (
            <Card
              key={row.id}
              className={cn(
                "rounded-2xl border shadow-[0_8px_24px_rgba(15,63,45,0.04)] transition",
                row.isActive ? "border-gold-600/20 bg-cream-50" : "border-border/70 bg-cream-100/60",
              )}
            >
              <CardContent className="p-4 sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div className="flex shrink-0 flex-col items-center gap-1.5">
                      <span
                        className="grid size-14 place-items-center rounded-2xl text-2xl shadow-sm ring-1 ring-black/10"
                        style={{ backgroundColor: row.color }}
                        aria-hidden="true"
                      >
                        {row.icon || "🎁"}
                      </span>
                      <span className="text-[10px] font-extrabold tracking-[0.1em] text-muted-foreground uppercase">
                        Segment {index + 1}
                      </span>
                    </div>

                    <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[1fr_5.5rem]">
                      <div className="space-y-1.5">
                        <Label htmlFor={`prize-name-${row.id}`} className="text-xs font-bold text-forest-950">
                          Prize name
                        </Label>
                        <Input
                          id={`prize-name-${row.id}`}
                          value={row.name}
                          onChange={(event) => updateRow(row.id, { name: event.target.value })}
                          disabled={row.saving}
                          maxLength={60}
                          className="h-10 bg-white font-semibold"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`prize-icon-${row.id}`} className="text-xs font-bold text-forest-950">
                          Icon
                        </Label>
                        <Input
                          id={`prize-icon-${row.id}`}
                          value={row.icon}
                          onChange={(event) => updateRow(row.id, { icon: event.target.value })}
                          disabled={row.saving}
                          maxLength={8}
                          className="h-10 bg-white text-center text-lg"
                        />
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor={`prize-description-${row.id}`} className="text-xs font-bold text-forest-950">
                          Description shown to customers
                        </Label>
                        <Input
                          id={`prize-description-${row.id}`}
                          value={row.description}
                          onChange={(event) => updateRow(row.id, { description: event.target.value })}
                          disabled={row.saving}
                          maxLength={160}
                          className="h-10 bg-white text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-gold-600/15 bg-cream-100/60 px-3.5 py-3 lg:flex-col lg:items-start lg:gap-3">
                    <div className="flex items-center gap-2.5">
                      <Switch
                        id={`prize-active-${row.id}`}
                        checked={row.isActive}
                        onCheckedChange={(checked) => updateRow(row.id, { isActive: checked })}
                        disabled={row.saving}
                        aria-label={`${row.name} is active on the wheel`}
                      />
                      <Label htmlFor={`prize-active-${row.id}`} className="cursor-pointer text-xs font-bold text-forest-950">
                        Active on wheel
                      </Label>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Switch
                        id={`prize-win-${row.id}`}
                        checked={row.isWin}
                        onCheckedChange={(checked) => updateRow(row.id, { isWin: checked })}
                        disabled={row.saving}
                        aria-label={`${row.name} gives a coupon`}
                      />
                      <Label htmlFor={`prize-win-${row.id}`} className="cursor-pointer text-xs font-bold text-forest-950">
                        Gives coupon
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-4 border-t border-gold-600/10 pt-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-wrap items-end gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor={`prize-weight-${row.id}`} className="text-xs font-bold text-forest-950">
                        Winning weight (%)
                      </Label>
                      <div className="relative w-36">
                        <Input
                          id={`prize-weight-${row.id}`}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          max={100}
                          step="0.01"
                          value={row.weightPercent}
                          onChange={(event) => updateRow(row.id, { weightPercent: event.target.value })}
                          disabled={!row.isActive || row.saving}
                          className="h-10 bg-white pr-8 font-bold disabled:bg-cream-200/50"
                        />
                        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                          %
                        </span>
                      </div>
                    </div>
                    <div className="pb-1.5">
                      <p className="text-[10px] font-extrabold tracking-[0.1em] text-muted-foreground uppercase">Actual chance</p>
                      <p className={cn("text-base font-black", row.isActive ? "text-forest-800" : "text-muted-foreground")}>
                        {row.isActive ? `${actualChance.toFixed(2)}%` : "Not on wheel"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {row.isWin ? "Winning spin creates a coupon." : "No coupon is created for this segment."}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="default"
                      onClick={() => void saveRow(row)}
                      disabled={row.saving}
                      className="min-w-24 shrink-0"
                    >
                      {row.saving ? (
                        <>
                          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Saving
                        </>
                      ) : (
                        <>
                          <Save className="size-3.5" aria-hidden="true" /> Save
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-muted-foreground">
        Keep at least two prizes active with a total weight above 0%. The wheel layout follows the segment order above. The top prize segment is where the pointer rests at the start.
      </p>
    </div>
  );
}
