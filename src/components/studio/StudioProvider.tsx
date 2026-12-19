"use client";

import { MotionConfig } from "framer-motion";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { readJson, runRadialTransition, safeSet, STORAGE_KEYS, type Point } from "@/lib/browser";
import {
  CHANNEL_OPTIONS,
  HERO_OPTIONS,
  PALETTES,
  isChannelPreset,
  isHeroArchetype,
  isLang,
  isPaletteId,
  isThemeMode,
  type Bi,
  type ChannelPreset,
  type HeroArchetype,
  type Lang,
  type PaletteId,
  type Quote,
  type ServiceId,
  type SlotId,
  type ThemeMode,
} from "@/lib/clinic";

export interface StudioPrefs {
  palette: PaletteId;
  mode: ThemeMode;
  heroArchetype: HeroArchetype;
  channelPreset: ChannelPreset;
  showInspector: boolean;
  showEstimator: boolean;
  lang: Lang;
}

export type WidgetKey = "showInspector" | "showEstimator";

export interface ToastState {
  id: number;
  text: string;
}

export const DEFAULT_PREFS: StudioPrefs = {
  palette: "clinical-porcelain",
  mode: "light",
  heroArchetype: "editorial-split",
  channelPreset: "whatsapp-call",
  showInspector: true,
  showEstimator: true,
  lang: "bn",
};

interface StudioContextValue extends StudioPrefs {
  hydrated: boolean;
  intent: ServiceId;
  slot: SlotId | null;
  toast: ToastState | null;
  t: (value: Bi) => string;
  setPalette: (palette: PaletteId, origin?: Point) => void;
  setMode: (mode: ThemeMode, origin?: Point) => void;
  setLang: (lang: Lang) => void;
  setHeroArchetype: (hero: HeroArchetype) => void;
  setChannelPreset: (preset: ChannelPreset) => void;
  setWidget: (key: WidgetKey, on: boolean) => void;
  setIntent: (service: ServiceId) => void;
  setSlot: (slot: SlotId | null) => void;
  setQuote: (quote: Quote | null) => void;
  getQuote: () => Quote | null;
  pushToast: (text: string) => void;
  buildSetupSummary: () => string;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside <StudioProvider>");
  return ctx;
}

function parsePrefs(raw: unknown): StudioPrefs | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  return {
    palette: isPaletteId(o.palette) ? o.palette : DEFAULT_PREFS.palette,
    mode: isThemeMode(o.mode) ? o.mode : DEFAULT_PREFS.mode,
    heroArchetype: isHeroArchetype(o.heroArchetype) ? o.heroArchetype : DEFAULT_PREFS.heroArchetype,
    channelPreset: isChannelPreset(o.channelPreset) ? o.channelPreset : DEFAULT_PREFS.channelPreset,
    showInspector: typeof o.showInspector === "boolean" ? o.showInspector : DEFAULT_PREFS.showInspector,
    showEstimator: typeof o.showEstimator === "boolean" ? o.showEstimator : DEFAULT_PREFS.showEstimator,
    lang: isLang(o.lang) ? o.lang : DEFAULT_PREFS.lang,
  };
}

function applyPrefsToDom(prefs: StudioPrefs): void {
  const root = document.documentElement;
  root.setAttribute("data-palette", prefs.palette);
  root.classList.toggle("dark", prefs.mode === "dark");
  root.setAttribute("lang", prefs.lang);
}

export function StudioProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<StudioPrefs>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);
  const [intent, setIntentState] = useState<ServiceId>("titanium-dental-implant");
  const [slot, setSlotState] = useState<SlotId | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const prefsRef = useRef<StudioPrefs>(DEFAULT_PREFS);
  const quoteRef = useRef<Quote | null>(null);
  const toastTimer = useRef<number | null>(null);

  const commit = useCallback((next: StudioPrefs) => {
    prefsRef.current = next;
    applyPrefsToDom(next);
    setPrefs(next);
  }, []);

  /* Restore the doctor's saved look after hydration so SSR markup stays neutral. */
  useEffect(() => {
    const saved = parsePrefs(readJson("local", STORAGE_KEYS.studio));
    if (saved) commit(saved);
    setHydrated(true);
  }, [commit]);

  useEffect(() => {
    if (hydrated) safeSet("local", STORAGE_KEYS.studio, JSON.stringify(prefs));
  }, [prefs, hydrated]);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const setPalette = useCallback(
    (palette: PaletteId, origin?: Point) => {
      if (prefsRef.current.palette === palette) return;
      runRadialTransition(() => commit({ ...prefsRef.current, palette }), origin);
    },
    [commit],
  );
  const setMode = useCallback(
    (mode: ThemeMode, origin?: Point) => {
      if (prefsRef.current.mode === mode) return;
      runRadialTransition(() => commit({ ...prefsRef.current, mode }), origin);
    },
    [commit],
  );
  const setLang = useCallback((lang: Lang) => commit({ ...prefsRef.current, lang }), [commit]);
  const setHeroArchetype = useCallback(
    (heroArchetype: HeroArchetype) => commit({ ...prefsRef.current, heroArchetype }),
    [commit],
  );
  const setChannelPreset = useCallback(
    (channelPreset: ChannelPreset) => commit({ ...prefsRef.current, channelPreset }),
    [commit],
  );
  const setWidget = useCallback(
    (key: WidgetKey, on: boolean) => commit({ ...prefsRef.current, [key]: on }),
    [commit],
  );
  const setIntent = useCallback((service: ServiceId) => setIntentState(service), []);
  const setSlot = useCallback((next: SlotId | null) => setSlotState(next), []);
  const setQuote = useCallback((quote: Quote | null) => {
    quoteRef.current = quote;
  }, []);
  const getQuote = useCallback(() => quoteRef.current, []);

  const pushToast = useCallback((text: string) => {
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const t = useCallback((value: Bi) => value[prefs.lang], [prefs.lang]);

  const buildSetupSummary = useCallback((): string => {
    const p = prefsRef.current;
    const palette = PALETTES.find((x) => x.id === p.palette);
    const hero = HERO_OPTIONS.find((x) => x.id === p.heroArchetype);
    const channel = CHANNEL_OPTIONS.find((x) => x.id === p.channelPreset);
    const onOff = (v: boolean): string => (v ? "On" : "Off");
    return [
      "Apex Dental & Implant Studio, selected setup",
      `Palette: ${palette?.name.en ?? p.palette}`,
      `Mode: ${p.mode === "dark" ? "Dark" : "Light"}`,
      `Hero layout: ${hero?.label.en ?? p.heroArchetype}`,
      `Booking channels: ${channel?.label.en ?? p.channelPreset}`,
      `Enamel & Crown Layer Inspector: ${onOff(p.showInspector)}`,
      `Implant & Aligner Estimator: ${onOff(p.showEstimator)}`,
      "",
      "export const STUDIO_SETUP = {",
      `  palette: "${p.palette}",`,
      `  mode: "${p.mode}",`,
      `  heroArchetype: "${p.heroArchetype}",`,
      `  channelPreset: "${p.channelPreset}",`,
      "  widgets: {",
      `    enamelCrownInspector: ${p.showInspector},`,
      `    implantAlignerEstimator: ${p.showEstimator},`,
      "  },",
      "} as const;",
    ].join("\n");
  }, []);

  const value = useMemo<StudioContextValue>(
    () => ({
      ...prefs,
      hydrated,
      intent,
      slot,
      toast,
      t,
      setPalette,
      setMode,
      setLang,
      setHeroArchetype,
      setChannelPreset,
      setWidget,
      setIntent,
      setSlot,
      setQuote,
      getQuote,
      pushToast,
      buildSetupSummary,
    }),
    [
      prefs, hydrated, intent, slot, toast, t, setPalette, setMode, setLang, setHeroArchetype,
      setChannelPreset, setWidget, setIntent, setSlot, setQuote, getQuote, pushToast, buildSetupSummary,
    ],
  );

  return (
    <StudioContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </StudioContext.Provider>
  );
}
