"use client";

import { Copy, Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ServiceIcon } from "@/components/icons/DentalIcons";
import { useStudio } from "@/components/studio/StudioProvider";
import { ChannelButtons, Segmented, TactileButton, useBooking } from "@/components/ui/Primitives";
import {
  consumeStoredTriage,
  copyText,
  debounce,
  readJson,
  replaceQuery,
  safeSet,
  STORAGE_KEYS,
  subscribeTriage,
  vibrate,
} from "@/lib/browser";
import {
  CHANNEL_LABEL,
  CHANNEL_LAYOUT,
  COPY,
  TIER_LABEL,
  TOOTH_MAX,
  TOOTH_MIN,
  bi,
  clampUnits,
  computeQuote,
  formatBdt,
  getService,
  isArchChoice,
  isArchService,
  isPerToothService,
  isPriceTier,
  isServiceId,
  numText,
  recoveryText,
  toothCountText,
  type ArchChoice,
  type ArchService,
  type CalcMode,
  type PerToothService,
  type PriceTier,
  type ServiceId,
  type TriagePayload,
} from "@/lib/clinic";

interface CalcState {
  mode: CalcMode;
  perTooth: PerToothService;
  archSvc: ArchService;
  tier: PriceTier;
  units: number;
  arch: ArchChoice;
}

const INITIAL: CalcState = {
  mode: "per-tooth",
  perTooth: "titanium-dental-implant",
  archSvc: "clear-aligners-braces",
  tier: "standard",
  units: 1,
  arch: "single",
};

const L = {
  title: bi("চিকিৎসা খরচ এস্টিমেটর", "Treatment cost estimator"),
  sub: bi("প্রক্রিয়া বেছে নিন, শুরুর খরচ সঙ্গে সঙ্গে দেখুন।", "Choose a procedure and see the starting investment instantly."),
  mode: bi("এস্টিমেটর মোড", "Estimator mode"),
  modeTooth: bi("প্রতি দাঁতের রিস্টোরেশন (ইমপ্ল্যান্ট / ক্রাউন)", "Per-Tooth Restorations (Implant / Crown)"),
  modeArch: bi("পূর্ণ আর্চ অর্থোডন্টিক্স ও হাইজিন", "Full-Arch Orthodontics & Hygiene"),
  procedure: bi("প্রক্রিয়া", "Procedure"),
  tier: bi("ম্যাটেরিয়াল টিয়ার", "Material tier"),
  teeth: bi("দাঁতের সংখ্যা", "Number of teeth"),
  fewer: bi("একটি কম", "One fewer tooth"),
  more: bi("একটি বেশি", "One more tooth"),
  arch: bi("কোন পাটি", "Which arch"),
  archSingle: bi("এক পাটি (উপরের বা নিচের)", "Single Arch (Upper or Lower)"),
  archBoth: bi("দুই পাটি (উপরের + নিচের)", "Both Arches (Upper + Lower)"),
  estimate: bi("আনুমানিক শুরুর খরচ", "Estimated starting investment"),
  recovery: bi("রিকভারি", "Recovery"),
  copy: bi("সারাংশ কপি করুন", "Copy Summary"),
  copied: bi("সারাংশ কপি হয়েছে", "Summary Copied"),
  send: bi("এই এস্টিমেট পাঠান", "Send this estimate"),
};

function applyService(state: CalcState, id: ServiceId): CalcState {
  if (isPerToothService(id)) return { ...state, mode: "per-tooth", perTooth: id };
  if (isArchService(id)) return { ...state, mode: "full-arch", archSvc: id };
  return state;
}

function applyTriage(state: CalcState, p: TriagePayload): CalcState {
  return { ...applyService(state, p.service), units: clampUnits(p.units), arch: p.arch };
}

function parseStored(raw: unknown): Partial<CalcState> {
  if (typeof raw !== "object" || raw === null) return {};
  const o = raw as Record<string, unknown>;
  const out: Partial<CalcState> = {};
  if (isPerToothService(o.perTooth)) out.perTooth = o.perTooth;
  if (isArchService(o.archSvc)) out.archSvc = o.archSvc;
  if (o.mode === "per-tooth" || o.mode === "full-arch") out.mode = o.mode;
  if (isPriceTier(o.tier)) out.tier = o.tier;
  if (typeof o.units === "number") out.units = clampUnits(o.units);
  if (isArchChoice(o.arch)) out.arch = o.arch;
  return out;
}

export function DentalTreatmentCalculator() {
  const { t, lang, intent, channelPreset, setIntent, setQuote } = useStudio();
  const { slip } = useBooking();
  const [state, setState] = useState<CalcState>(() => applyService(INITIAL, intent));
  const restored = useRef(false);
  const skipIntentPush = useRef(true);
  const skipIntentPull = useRef(true);

  const service: ServiceId = state.mode === "per-tooth" ? state.perTooth : state.archSvc;
  const quote = useMemo(
    () => computeQuote({ service, tier: state.tier, units: state.units, arch: state.arch }),
    [service, state.tier, state.units, state.arch],
  );
  const svc = getService(service);

  /* Restore after mount (hydration safe): session, then URL, then a pending triage handoff. */
  useEffect(() => {
    let next: CalcState = { ...state, ...parseStored(readJson("session", STORAGE_KEYS.calc)) };
    const params = new URLSearchParams(window.location.search);
    const qService = params.get("service");
    if (isServiceId(qService)) next = applyService(next, qService);
    const qUnits = params.get("units");
    if (qUnits !== null && qUnits !== "") next = { ...next, units: clampUnits(Number(qUnits)) };
    const triage = consumeStoredTriage();
    if (triage) next = applyTriage(next, triage);
    setState(next);
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Live handoff from the hero triage card. */
  useEffect(() => subscribeTriage((p) => setState((s) => applyTriage(s, p))), []);

  /* Hero chips drive the calculator, the calculator drives the booking intent. */
  useEffect(() => {
    if (skipIntentPull.current) {
      skipIntentPull.current = false;
      return;
    }
    setState((s) => {
      const current = s.mode === "per-tooth" ? s.perTooth : s.archSvc;
      return current === intent ? s : applyService(s, intent);
    });
  }, [intent]);
  useEffect(() => {
    if (skipIntentPush.current) {
      skipIntentPush.current = false;
      return;
    }
    setIntent(service);
  }, [service, setIntent]);

  useEffect(() => {
    setQuote(quote);
  }, [quote, setQuote]);
  useEffect(() => () => setQuote(null), [setQuote]);

  /* Debounced URL and sessionStorage sync keeps Safari happy. */
  const sync = useMemo(
    () =>
      debounce((snapshot: CalcState, id: ServiceId, units: number) => {
        replaceQuery({ service: id, units: String(units) });
        safeSet("session", STORAGE_KEYS.calc, JSON.stringify(snapshot));
      }, 280),
    [],
  );
  useEffect(() => {
    if (restored.current) sync(state, service, quote.units);
  }, [state, service, quote.units, sync]);
  useEffect(() => () => sync.cancel(), [sync]);

  const patch = (p: Partial<CalcState>): void => setState((s) => ({ ...s, ...p }));
  const isTooth = state.mode === "per-tooth";
  const toothProcedures = [
    { id: "titanium-dental-implant", label: t(getService("titanium-dental-implant").name) },
    { id: "rotary-root-canal-crown", label: t(getService("rotary-root-canal-crown").name) },
  ] as const;
  const archProcedures = [
    { id: "clear-aligners-braces", label: t(getService("clear-aligners-braces").name) },
    { id: "ultrasonic-scaling-whitening", label: t(getService("ultrasonic-scaling-whitening").name) },
  ] as const;

  const primaryChannel = CHANNEL_LAYOUT[channelPreset].primary;
  const sendLabel = `${t(L.send)} (${t(CHANNEL_LABEL[primaryChannel])})`;

  return (
    <div className="apex-card rounded-3xl p-5 md:p-7">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
          <ServiceIcon id={service} className="h-6 w-6" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold leading-[1.35] text-ink md:text-2xl">{t(L.title)}</h2>
          <p className="mt-1 text-[0.875rem] leading-[1.65] text-ink-soft">{t(L.sub)}</p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <Segmented<CalcMode>
          layoutId="dental-calc-mode"
          ariaLabel={t(L.mode)}
          value={state.mode}
          onChange={(id) => patch({ mode: id })}
          options={[
            { id: "per-tooth", label: t(L.modeTooth) },
            { id: "full-arch", label: t(L.modeArch) },
          ]}
        />

        {isTooth ? (
          <>
            <Segmented<PerToothService>
              layoutId="dental-proc-tooth"
              ariaLabel={t(L.procedure)}
              value={state.perTooth}
              onChange={(id) => patch({ perTooth: id })}
              options={toothProcedures}
            />
            <Segmented<PriceTier>
              layoutId="dental-tier-pill"
              ariaLabel={t(L.tier)}
              value={state.tier}
              onChange={(id) => patch({ tier: id })}
              options={[
                { id: "standard", label: t(TIER_LABEL.standard) },
                { id: "premium", label: t(TIER_LABEL.premium) },
              ]}
            />
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <label htmlFor="apex-tooth-range" className="text-[0.8125rem] font-semibold text-ink-soft">
                  {t(L.teeth)}
                </label>
                <span className="apex-num text-[0.9375rem] font-semibold text-ink">{toothCountText(state.units, lang)}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={t(L.fewer)}
                  disabled={state.units <= TOOTH_MIN}
                  onClick={() => {
                    vibrate(8);
                    patch({ units: clampUnits(state.units - 1) });
                  }}
                  className="apex-hairline inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-ink transition-transform active:scale-[0.94] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden />
                </button>
                <input
                  id="apex-tooth-range"
                  type="range"
                  min={TOOTH_MIN}
                  max={TOOTH_MAX}
                  step={1}
                  value={state.units}
                  aria-valuetext={toothCountText(state.units, lang)}
                  onChange={(e) => patch({ units: clampUnits(Number(e.target.value)) })}
                  style={{ accentColor: "rgb(var(--accent-primary))" }}
                  className="h-11 w-full cursor-pointer"
                />
                <button
                  type="button"
                  aria-label={t(L.more)}
                  disabled={state.units >= TOOTH_MAX}
                  onClick={() => {
                    vibrate(8);
                    patch({ units: clampUnits(state.units + 1) });
                  }}
                  className="apex-hairline inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-card text-ink transition-transform active:scale-[0.94] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <div className="mt-1 flex justify-between px-14 text-[0.6875rem] text-ink-soft" aria-hidden>
                {Array.from({ length: TOOTH_MAX }, (_, i) => (
                  <span key={i} className="apex-num">{numText(i + 1, lang)}</span>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <Segmented<ArchService>
              layoutId="dental-proc-arch"
              ariaLabel={t(L.procedure)}
              value={state.archSvc}
              onChange={(id) => patch({ archSvc: id })}
              options={archProcedures}
            />
            <Segmented<ArchChoice>
              layoutId="dental-arch-pill"
              ariaLabel={t(L.arch)}
              value={state.arch}
              onChange={(id) => patch({ arch: id })}
              options={[
                { id: "single", label: t(L.archSingle) },
                { id: "both", label: t(L.archBoth) },
              ]}
            />
          </>
        )}
      </div>

      <div aria-live="polite" aria-atomic="true" className="mt-5 rounded-2xl bg-recessed p-4 md:p-5">
        <p className="text-[0.8125rem] font-medium text-ink-soft">{t(L.estimate)}</p>
        <p className="apex-num mt-1 text-4xl font-semibold leading-[1.2] text-ink md:text-5xl">{formatBdt(quote.amount)}</p>
        <p className="apex-num mt-1 min-h-[1.5rem] text-[0.8125rem] text-ink-soft">
          {isTooth ? `${formatBdt(quote.unitAmount)} × ${quote.units}` : t(state.arch === "both" ? L.archBoth : L.archSingle)}
        </p>
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.8125rem]">
          <div className="flex gap-2">
            <dt className="text-ink-soft">{t(L.recovery)}</dt>
            <dd className="font-semibold text-ink">{recoveryText(quote.recoveryMin, quote.recoveryMax, lang)}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="sr-only">{t(L.procedure)}</dt>
            <dd className="text-ink-soft">{t(svc.scope)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-[0.75rem] leading-[1.6] text-ink-soft">{t(COPY.rateNote)}</p>
      </div>

      <div className="mt-5 space-y-2">
        <ChannelButtons primaryLabel={sendLabel} message={slip} />
        <TactileButton
          variant="quiet"
          label={t(L.copy)}
          confirmedLabel={t(L.copied)}
          reserveLabels={[t(L.copied)]}
          icon={<Copy className="h-4 w-4" aria-hidden />}
          onPress={() => copyText(slip())}
          className="w-full sm:w-auto"
        />
      </div>
    </div>
  );
}
