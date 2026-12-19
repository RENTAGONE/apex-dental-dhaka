"use client";

import { motion } from "framer-motion";
import { Copy, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useStudio } from "@/components/studio/StudioProvider";
import { CircularThemeToggle, Segmented, SPRING, TactileButton } from "@/components/ui/Primitives";
import { cn, copyText, originFromEvent, vibrate } from "@/lib/browser";
import { CHANNEL_OPTIONS, HERO_OPTIONS, PALETTES, bi } from "@/lib/clinic";

const L = {
  pill: bi("ডিজাইন বদলান", "Customize Look"),
  title: bi("আপনার স্টুডিওর লুক", "Your studio look"),
  close: bi("বন্ধ করুন", "Close"),
  palette: bi("রঙের প্যালেট", "Color palette"),
  layout: bi("হিরো লেআউট", "Hero layout"),
  channel: bi("বুকিং চ্যানেল", "Booking channel"),
  mode: bi("থিম মোড", "Theme mode"),
  modeLight: bi("লাইট মোড চালু", "Light mode is on"),
  modeDark: bi("ডার্ক মোড চালু", "Dark mode is on"),
  widgets: bi("উইজেট", "Widgets"),
  inspector: bi("এনামেল ও ক্রাউন লেয়ার ইন্সপেক্টর", "Enamel & Crown Layer Inspector"),
  estimator: bi("ইমপ্ল্যান্ট ও অ্যালাইনার এস্টিমেটর", "Implant & Aligner Estimator"),
  copy: bi("নির্বাচিত সেটআপ কপি করুন", "Copy Selected Setup"),
  copied: bi("সেটআপ কপি হয়েছে", "Setup Copied"),
};

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        vibrate(8);
        onChange(!on);
      }}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-1 text-left text-[0.875rem] font-medium leading-[1.45] text-ink"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200", on ? "bg-accent" : "bg-recessed apex-hairline")}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-card shadow-sm transition-transform duration-200",
            on ? "translate-x-5" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[0.8125rem] font-semibold text-ink-soft">{title}</h3>
      {children}
    </section>
  );
}

export function StudioCustomizerPill() {
  const [isOpen, setIsOpen] = useState(false);
  const pillRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const {
    t, mode, palette, heroArchetype, channelPreset, showInspector, showEstimator,
    setPalette, setHeroArchetype, setChannelPreset, setWidget, buildSetupSummary,
  } = useStudio();

  /* The lock lives and dies with the open drawer, so it can never be left behind. */
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const pill = pillRef.current;
    return () => {
      document.body.style.overflow = previous;
      pill?.focus();
    };
  }, [isOpen]);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, [tabindex]:not([tabindex='-1'])");
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <button
        ref={pillRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          vibrate(8);
          setIsOpen(true);
        }}
        className="apex-float apex-rim fixed bottom-20 left-3 z-50 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.8125rem] font-semibold text-ink opacity-100 transition-transform duration-[120ms] active:scale-[0.97] md:bottom-5 md:left-5"
      >
        <SlidersHorizontal className="h-4 w-4 text-accent" aria-hidden />
        {t(L.pill)}
      </button>

      {isOpen && (
        <>
          <div aria-hidden onClick={() => setIsOpen(false)} className="fixed inset-0 z-[68] bg-ink/30 backdrop-blur-[2px]" />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t(L.title)}
            onKeyDown={onKeyDown}
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={SPRING}
            className="apex-modal apex-rim fixed inset-x-0 bottom-0 z-[70] max-h-[86dvh] overflow-y-auto overscroll-contain rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-5 md:left-5 md:w-[26rem] md:rounded-3xl"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold leading-[1.35] text-ink">{t(L.title)}</h2>
              <button
                ref={closeRef}
                type="button"
                aria-label={t(L.close)}
                onClick={() => setIsOpen(false)}
                className="apex-hairline inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="space-y-5">
              <Group title={t(L.palette)}>
                <div className="grid grid-cols-2 gap-2">
                  {PALETTES.map((p) => {
                    const active = p.id === palette;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={(e) => {
                          vibrate(8);
                          setPalette(p.id, originFromEvent(e));
                        }}
                        className={cn(
                          "flex min-h-14 items-center gap-3 rounded-2xl bg-card p-2 text-left text-[0.8125rem] font-semibold leading-[1.35] text-ink",
                          active ? "ring-2 ring-accent" : "apex-hairline",
                        )}
                      >
                        <span
                          aria-hidden
                          className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full apex-hairline"
                          style={{ background: `linear-gradient(135deg, ${p.canvas} 0 48%, ${p.accent} 48% 100%)` }}
                        >
                          <span className="absolute bottom-1 right-1 h-3 w-3 rounded-full ring-2 ring-white/70" style={{ background: p.accentAlt }} />
                        </span>
                        <span>{t(p.name)}</span>
                      </button>
                    );
                  })}
                </div>
              </Group>

              <Group title={t(L.layout)}>
                <Segmented
                  layoutId="studio-layout-pill"
                  orientation="stack"
                  ariaLabel={t(L.layout)}
                  value={heroArchetype}
                  onChange={(id) => setHeroArchetype(id)}
                  options={HERO_OPTIONS.map((o) => ({ id: o.id, label: t(o.label), hint: t(o.hint) }))}
                />
              </Group>

              <Group title={t(L.channel)}>
                <Segmented
                  layoutId="studio-channel-pill"
                  orientation="stack"
                  ariaLabel={t(L.channel)}
                  value={channelPreset}
                  onChange={(id) => setChannelPreset(id)}
                  options={CHANNEL_OPTIONS.map((o) => ({ id: o.id, label: t(o.label), hint: t(o.hint) }))}
                />
              </Group>

              <Group title={t(L.mode)}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[0.875rem] font-medium text-ink">{t(mode === "dark" ? L.modeDark : L.modeLight)}</span>
                  <CircularThemeToggle />
                </div>
              </Group>

              <Group title={t(L.widgets)}>
                <Switch label={t(L.inspector)} on={showInspector} onChange={(on) => setWidget("showInspector", on)} />
                <Switch label={t(L.estimator)} on={showEstimator} onChange={(on) => setWidget("showEstimator", on)} />
              </Group>

              <TactileButton
                variant="primary"
                label={t(L.copy)}
                confirmedLabel={t(L.copied)}
                reserveLabels={[t(L.copied)]}
                icon={<Copy className="h-4 w-4" aria-hidden />}
                onPress={() => copyText(buildSetupSummary())}
                className="w-full"
              />
            </div>
          </motion.div>
        </>
      )}
    </>
  );
}
