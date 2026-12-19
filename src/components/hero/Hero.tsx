"use client";

import { LayoutGroup, motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ApexMark, ArchGlyph, ImplantSchematic, ServiceIcon } from "@/components/icons/DentalIcons";
import { useStudio } from "@/components/studio/StudioProvider";
import {
  ChannelButtons,
  CircularThemeToggle,
  LanguageToggle,
  SPRING,
  ZeroClsScrambleTelemetry,
} from "@/components/ui/Primitives";
import { cn, emitTriage, vibrate } from "@/lib/browser";
import {
  ARCH_AREAS,
  AREA_LABEL,
  CLINIC,
  COPY,
  ILLUSTRATIVE_EN,
  QUADRANT_AREAS,
  SERVICES,
  SLOT_OPTIONS,
  bi,
  formatBdt,
  getDhakaStatus,
  getService,
  type DhakaStatus,
  type TriageArea,
} from "@/lib/clinic";

const L = {
  intent: bi("কোন চিকিৎসা নিয়ে জানতে চান", "Which treatment are you asking about"),
  feeTitle: bi("ফি ম্যাট্রিক্স", "Fee matrix"),
  slot: bi("পছন্দের ভিজিট সময়, নিশ্চিত স্লট চ্যাটে জানানো হবে", "Preferred visit window, the exact slot is confirmed in chat"),
  triageTitle: bi("দাঁত ও আর্চ কুইক ট্রায়াজ", "Tooth and arch quick triage"),
  triageSub: bi("সমস্যা ও জায়গা বাছুন, নিচের এস্টিমেটর নিজে থেকেই সাজবে।", "Pick the concern and the area. The estimator below fills itself."),
  area: bi("কোন অংশ", "Which area"),
  seeEstimate: bi("এস্টিমেট দেখুন", "See the estimate"),
  schematicTitle: bi("টাইটানিয়াম ইমপ্ল্যান্ট ও জিরকোনিয়া ক্রাউন, ক্রস সেকশন", "Titanium implant and zirconia crown, cross-section"),
  rates: bi("শুরুর রেট", "Starting rates"),
  legendCrown: bi("জিরকোনিয়া ক্রাউন", "Zirconia crown"),
  legendAbutment: bi("অ্যাবাটমেন্ট সংযোগ", "Abutment connector"),
  legendImplant: bi("টাইটানিয়াম ইমপ্ল্যান্ট বডি", "Titanium implant body"),
  legendBone: bi("চোয়ালের হাড়", "Alveolar bone"),
  recovery: bi("রিকভারি", "Recovery"),
};

/* ---------- Hydration safe Dhaka status ---------- */

function useDhakaStatus(): DhakaStatus | null {
  const [status, setStatus] = useState<DhakaStatus | null>(null);
  useEffect(() => {
    const tick = (): void => setStatus(getDhakaStatus(new Date()));
    tick();
    const id = window.setInterval(tick, 60000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}

function TopBar() {
  const { t } = useStudio();
  const status = useDhakaStatus();
  return (
    <div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="apex-card inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-accent">
            <ApexMark className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-[0.9375rem] font-semibold leading-[1.35] text-ink">{t(CLINIC.name)}</p>
            <p className="text-[0.6875rem] leading-[1.5] text-ink-soft">{t(CLINIC.badge)}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle />
          <CircularThemeToggle className="hidden sm:inline-flex" />
        </div>
      </div>
      <div className="border-y border-hairline/10 bg-recessed/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 md:px-8">
          <div className="inline-flex h-8 min-w-[18.5rem] items-center gap-2 text-[0.8125rem] font-medium text-ink">
            <span aria-hidden className={cn("h-2 w-2 shrink-0 rounded-full", status?.open ? "bg-accent" : "bg-ink-soft/60")} />
            <span className="whitespace-nowrap">{status ? t(status.label) : t(COPY.hoursNeutral)}</span>
            <ZeroClsScrambleTelemetry value={status?.time ?? ""} widthCh={14} className="text-[0.8125rem]" />
          </div>
          <p className="inline-flex items-center gap-1.5 text-[0.8125rem] leading-[1.5] text-ink-soft">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {t(CLINIC.location)}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Shared hero pieces ---------- */

function HeroCopy() {
  const { t } = useStudio();
  return (
    <div>
      <h1 id="hero-title" className="apex-display font-display text-[1.75rem] font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">
        {t(COPY.heroTitle)}
      </h1>
      <p className="mt-3 max-w-[34rem] text-[0.9375rem] leading-[1.65] text-ink-soft md:text-base">{t(COPY.heroSub)}</p>
    </div>
  );
}

function IntentChips() {
  const { intent, setIntent, t } = useStudio();
  return (
    <div role="radiogroup" aria-label={t(L.intent)} className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {SERVICES.map((s) => {
        const active = s.id === intent;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              vibrate(8);
              setIntent(s.id);
            }}
            className={cn(
              "relative flex min-h-12 items-center rounded-xl px-3 py-2 text-left text-[0.8125rem] font-medium leading-[1.35]",
              active ? "text-accent-on" : "apex-hairline bg-card text-ink",
            )}
          >
            {active ? (
              <motion.span
                layoutId="hero-intent-pill"
                transition={SPRING}
                className="absolute inset-0 rounded-xl bg-accent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]"
              />
            ) : null}
            <span className="relative z-10 flex items-center gap-2">
              <ServiceIcon id={s.id} className="h-5 w-5 shrink-0" />
              {t(s.chip)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function BookingActions() {
  const { intent, lang, channelPreset } = useStudio();
  const svc = getService(intent);
  const labelFor = (chip: { bn: string; en: string }): string => (lang === "bn" ? `${chip.bn} বুক করুন` : `Book ${chip.en}`);
  const all = SERVICES.map((s) => labelFor(s.chip));
  const current = labelFor(svc.chip);
  /* channelPreset is read so the primary glyph and label re-render with the preset. */
  return (
    <ChannelButtons
      key={channelPreset}
      primaryLabel={current}
      reserveLabels={all.filter((x) => x !== current)}
    />
  );
}

function StartingRateFootnote({ className }: { className?: string }) {
  const { t } = useStudio();
  return <p className={cn("text-[0.75rem] leading-[1.6] text-ink-soft", className)}>{t(COPY.rateNote)}</p>;
}

function RateLedger() {
  const { t, intent, setIntent } = useStudio();
  return (
    <div className="apex-card overflow-hidden rounded-2xl">
      <ul className="divide-y divide-hairline/10">
        {SERVICES.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={intent === s.id}
              onClick={() => setIntent(s.id)}
              className={cn(
                "flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                intent === s.id ? "bg-accent/10" : "bg-transparent",
              )}
            >
              <span className="min-w-0">
                <span className="block text-[0.875rem] font-semibold leading-[1.4] text-ink">{t(s.name)}</span>
                <span className="block text-[0.75rem] leading-[1.5] text-ink-soft">{t(s.scope)}</span>
              </span>
              <span className="shrink-0 text-right text-[0.8125rem] text-ink-soft">
                {t(COPY.from)} <span className="apex-num text-[0.9375rem] font-semibold text-ink">{formatBdt(s.from)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <StartingRateFootnote className="border-t border-hairline/10 px-4 py-3" />
    </div>
  );
}

function SchematicCard() {
  const { t, lang } = useStudio();
  const legend: readonly { label: typeof L.legendCrown; dot: string }[] = [
    { label: L.legendCrown, dot: "bg-accent" },
    { label: L.legendAbutment, dot: "bg-accent-alt" },
    { label: L.legendImplant, dot: "bg-accent/40 ring-1 ring-accent" },
    { label: L.legendBone, dot: "bg-recessed ring-1 ring-ink/40" },
  ];
  return (
    <figure className="apex-card rounded-3xl p-4 md:p-5">
      <ImplantSchematic className="mx-auto h-auto w-full max-w-[22rem]" label={t(L.schematicTitle)} />
      <figcaption className="mt-3 space-y-2">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
          {legend.map((item) => (
            <li key={item.label.en} className="flex items-center gap-2 text-[0.75rem] leading-[1.45] text-ink-soft">
              <span aria-hidden className={cn("h-2.5 w-2.5 shrink-0 rounded-full", item.dot)} />
              {t(item.label)}
            </li>
          ))}
        </ul>
        <p className="text-[0.75rem] leading-[1.6] text-ink-soft">
          {ILLUSTRATIVE_EN}
          {lang === "bn" ? <span className="block">{COPY.schematicNote.bn}</span> : null}
        </p>
      </figcaption>
    </figure>
  );
}

/* ---------- Layout 1: editorial split ---------- */

function EditorialSplit() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-5 lg:col-span-7">
        <HeroCopy />
        <IntentChips />
        <BookingActions />
      </div>
      <aside className="space-y-4 lg:col-span-5">
        <SchematicCard />
        <RateLedger />
      </aside>
    </div>
  );
}

/* ---------- Layout 2: swiss ledger ---------- */

function SwissLedger() {
  const { t, intent, setIntent, slot, setSlot } = useStudio();
  return (
    <div className="space-y-5">
      <HeroCopy />
      <div>
        <div role="radiogroup" aria-label={t(L.feeTitle)} className="border border-hairline/25 bg-card">
          {SERVICES.map((s, i) => {
            const active = s.id === intent;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  vibrate(8);
                  setIntent(s.id);
                }}
                className={cn(
                  "relative grid min-h-14 w-full grid-cols-[1fr_auto] items-center gap-x-4 px-4 py-3 text-left md:grid-cols-[2.2fr_1.5fr_1.3fr_auto]",
                  i > 0 && "border-t border-hairline/25",
                )}
              >
                {active ? (
                  <motion.span layoutId="hero-intent-pill" transition={SPRING} className="absolute inset-0 bg-accent/10 shadow-[inset_3px_0_0_0_rgb(var(--accent-primary))]" />
                ) : null}
                <span className="relative z-10 flex items-center gap-3">
                  <ServiceIcon id={s.id} className="h-5 w-5 shrink-0 text-accent" />
                  <span>
                    <span className="block text-[0.875rem] font-semibold leading-[1.4] text-ink">{t(s.name)}</span>
                    <span className="block text-[0.75rem] leading-[1.5] text-ink-soft md:hidden">{t(s.scope)}</span>
                  </span>
                </span>
                <span className="relative z-10 hidden text-[0.8125rem] text-ink-soft md:block">{t(s.scope)}</span>
                <span className="relative z-10 hidden text-[0.8125rem] text-ink-soft md:block">{t(s.recovery)}</span>
                <span className="relative z-10 text-right text-[0.8125rem] text-ink-soft">
                  {t(COPY.from)} <span className="apex-num text-[1rem] font-semibold text-ink">{formatBdt(s.from)}</span>
                </span>
              </button>
            );
          })}
        </div>
        <StartingRateFootnote className="mt-2" />
      </div>
      <div>
        <p className="mb-2 text-[0.8125rem] font-medium leading-[1.5] text-ink-soft">{t(L.slot)}</p>
        <div className="flex flex-wrap gap-2">
          {SLOT_OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={slot === o.id}
              onClick={() => setSlot(slot === o.id ? null : o.id)}
              className={cn(
                "min-h-11 rounded-full px-4 text-[0.8125rem] font-semibold transition-colors",
                slot === o.id ? "bg-accent text-accent-on" : "apex-hairline bg-card text-ink",
              )}
            >
              {t(o.label)}
            </button>
          ))}
        </div>
      </div>
      <BookingActions />
    </div>
  );
}

/* ---------- Layout 3: clinical focus ---------- */

function areaOptionsFor(perTooth: boolean): readonly TriageArea[] {
  return perTooth ? QUADRANT_AREAS : ARCH_AREAS;
}

function TriageCard() {
  const { t, intent } = useStudio();
  const svc = getService(intent);
  const [area, setArea] = useState<TriageArea | null>(null);
  const options = areaOptionsFor(svc.mode === "per-tooth");
  const validArea = area !== null && options.includes(area) ? area : null;
  const first = useRef(true);

  /* Hand the selection to DentalTreatmentCalculator through the bus and sessionStorage. */
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    emitTriage({ service: intent, units: 1, arch: validArea === "both" ? "both" : "single", area: validArea });
  }, [intent, validArea]);

  return (
    <div className="apex-float apex-rim rounded-3xl p-4 md:p-5">
      <h2 className="font-display text-lg font-semibold leading-[1.35] text-ink">{t(L.triageTitle)}</h2>
      <p className="mb-4 mt-1 text-[0.8125rem] leading-[1.6] text-ink-soft">{t(L.triageSub)}</p>
      <IntentChips />
      <p className="mb-2 mt-4 text-[0.8125rem] font-semibold text-ink-soft">{t(L.area)}</p>
      <div role="radiogroup" aria-label={t(L.area)} className={cn("grid gap-2", options.length === 4 ? "grid-cols-2" : "grid-cols-3")}>
        {options.map((a) => {
          const active = a === validArea;
          return (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                vibrate(8);
                setArea(a);
              }}
              className={cn(
                "relative flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[0.75rem] font-semibold leading-[1.35]",
                active ? "text-accent-on" : "apex-hairline bg-card text-ink",
              )}
            >
              {active ? (
                <motion.span layoutId="triage-area-pill" transition={SPRING} className="absolute inset-0 rounded-xl bg-accent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]" />
              ) : null}
              <ArchGlyph area={a} className="relative z-10 h-9 w-11" />
              <span className="relative z-10">{t(AREA_LABEL[a])}</span>
            </button>
          );
        })}
      </div>
      <a href="#estimator" className="mt-4 inline-flex min-h-11 items-center text-[0.875rem] font-semibold text-accent underline-offset-4 hover:underline">
        {t(L.seeEstimate)}
      </a>
    </div>
  );
}

function ClinicalFocus() {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-5">
        <HeroCopy />
        <BookingActions />
        <StartingRateFootnote />
      </div>
      <TriageCard />
    </div>
  );
}

/* ---------- Hero shell ---------- */

export function Hero() {
  const { heroArchetype } = useStudio();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-x-clip bg-canvas">
      <TopBar />
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 md:px-8 md:pb-14 md:pt-10">
        <LayoutGroup id={heroArchetype}>
          {heroArchetype === "editorial-split" ? <EditorialSplit /> : null}
          {heroArchetype === "swiss-ledger" ? <SwissLedger /> : null}
          {heroArchetype === "clinical-focus" ? <ClinicalFocus /> : null}
        </LayoutGroup>
      </div>
    </section>
  );
}
