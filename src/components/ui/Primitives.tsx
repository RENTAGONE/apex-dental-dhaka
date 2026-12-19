"use client";

import { motion, useScroll } from "framer-motion";
import { Check, Loader2, Moon, Sun } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { ChannelGlyph } from "@/components/icons/DentalIcons";
import { useStudio } from "@/components/studio/StudioProvider";
import { cn, copyText, dial, openExternal, originFromEvent, prefersReducedMotion, useIsoLayoutEffect, vibrate } from "@/lib/browser";
import {
  CHANNEL_LABEL,
  CHANNEL_LAYOUT,
  CLINIC,
  bi,
  buildSlip,
  channelUrl,
  type ChannelId,
} from "@/lib/clinic";

export const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.8 } as const;

/* =====================================================================
   TactileButton: idle, hover, active recoil, pending, confirmed.
   Labels share one grid cell, so the widest label fixes the width (CLS 0).
   ===================================================================== */

type TactileVariant = "primary" | "secondary" | "quiet";

const BASE =
  "apex-tactile group relative inline-flex min-h-[48px] items-center justify-center rounded-2xl px-5 text-[0.9375rem] font-semibold leading-[1.35] select-none " +
  "transition-[transform,box-shadow,background-color] duration-[120ms] ease-out hover:-translate-y-[1px] active:translate-y-[1px] active:scale-[0.97] " +
  "disabled:pointer-events-none disabled:opacity-60";

const VARIANT: Record<TactileVariant, string> = {
  primary:
    "bg-accent text-accent-on shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2),0_8px_20px_-10px_rgb(var(--shadow-ink)/0.55)]",
  secondary:
    "bg-card text-ink shadow-[0_0_0_0.5px_rgb(var(--border-hairline)/0.2),0_1px_2px_rgb(var(--shadow-ink)/0.08)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_0_0_0.5px_rgb(var(--border-hairline)/0.16)]",
  quiet: "bg-transparent text-ink",
};

type Phase = "idle" | "pending" | "confirmed";

export interface TactileButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  label: string;
  confirmedLabel?: string;
  /** Extra labels that may appear later; the button reserves room for the widest one. */
  reserveLabels?: readonly string[];
  icon?: ReactNode;
  variant?: TactileVariant;
  onPress?: (event: MouseEvent<HTMLButtonElement>) => void | boolean | Promise<void | boolean>;
}

function isThenable(v: unknown): v is Promise<void | boolean> {
  return typeof v === "object" && v !== null && typeof (v as { then?: unknown }).then === "function";
}

export function TactileButton({
  label,
  confirmedLabel,
  reserveLabels,
  icon,
  variant = "primary",
  onPress,
  className,
  ...rest
}: TactileButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const mounted = useRef(true);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const finish = useCallback(
    (result: void | boolean) => {
      if (!mounted.current) return;
      if (result === false || !confirmedLabel) {
        setPhase("idle");
        return;
      }
      setPhase("confirmed");
      timer.current = window.setTimeout(() => {
        if (mounted.current) setPhase("idle");
      }, 1800);
    },
    [confirmedLabel],
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>): void => {
    if (phase !== "idle") return;
    vibrate(10);
    if (!onPress) return;
    const result = onPress(event);
    if (isThenable(result)) {
      setPhase("pending");
      result.then(finish, () => mounted.current && setPhase("idle"));
    } else if (confirmedLabel && result !== false) {
      finish(result);
    }
  };

  const confirmed = phase === "confirmed";
  const ghostLabels = [label, ...(reserveLabels ?? [])];
  return (
    <button
      type="button"
      {...rest}
      aria-busy={phase === "pending"}
      onClick={handleClick}
      className={cn(BASE, VARIANT[variant], className)}
    >
      <span className="relative z-[2] inline-grid items-center justify-items-center">
        {ghostLabels.map((g, i) => (
          <span
            key={`${g}-${i}`}
            aria-hidden={i > 0 || confirmed ? true : undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center gap-2 whitespace-nowrap",
              (i > 0 || confirmed) && "invisible",
            )}
          >
            {g}
            <span className="inline-flex h-5 w-5 items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5">
              {i === 0 && phase === "pending" ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden /> : i === 0 ? icon : null}
            </span>
          </span>
        ))}
        {confirmedLabel ? (
          <span
            aria-hidden={!confirmed}
            className={cn("col-start-1 row-start-1 inline-flex items-center gap-2 whitespace-nowrap", !confirmed && "invisible")}
          >
            {confirmedLabel}
            <span className="inline-flex h-5 w-5 items-center justify-center">
              <Check className="h-4 w-4" aria-hidden />
            </span>
          </span>
        ) : null}
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {confirmed && confirmedLabel ? confirmedLabel : ""}
      </span>
    </button>
  );
}

/* =====================================================================
   Segmented radio group with a shared spring pill (layoutId).
   ===================================================================== */

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  hint?: string;
}

export function Segmented<T extends string>({
  layoutId,
  options,
  value,
  onChange,
  ariaLabel,
  orientation = "row",
  className,
}: {
  layoutId: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (id: T, event: MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
  orientation?: "row" | "stack";
  className?: string;
}) {
  const style: CSSProperties | undefined =
    orientation === "row" ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` } : undefined;
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      style={style}
      className={cn("gap-1 rounded-2xl bg-recessed p-1", orientation === "row" ? "grid" : "flex flex-col", className)}
    >
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={(e) => {
              vibrate(8);
              onChange(o.id, e);
            }}
            className="relative flex min-h-11 items-center justify-center rounded-xl px-3 py-2 text-center text-[0.8125rem] font-semibold leading-[1.35] transition-colors"
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                transition={SPRING}
                className="absolute inset-0 rounded-xl bg-accent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]"
              />
            ) : null}
            <span className={cn("relative z-10 flex flex-col items-center", active ? "text-accent-on" : "text-ink")}>
              <span>{o.label}</span>
              {o.hint ? <span className={cn("text-[0.6875rem] font-normal", active ? "text-accent-on/80" : "text-ink-soft")}>{o.hint}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* =====================================================================
   Theme and language toggles
   ===================================================================== */

export function CircularThemeToggle({ className }: { className?: string }) {
  const { mode, setMode, t } = useStudio();
  const next = mode === "dark" ? "light" : "dark";
  const label = next === "dark" ? bi("ডার্ক মোডে যান", "Switch to dark mode") : bi("লাইট মোডে যান", "Switch to light mode");
  return (
    <button
      type="button"
      aria-label={t(label)}
      onClick={(e) => {
        vibrate(8);
        setMode(next, originFromEvent(e));
      }}
      className={cn(
        "apex-hairline relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-card text-ink transition-transform duration-[120ms] active:scale-[0.94]",
        className,
      )}
    >
      <Sun
        aria-hidden
        className={cn("absolute h-5 w-5 transition-transform duration-300", mode === "dark" ? "rotate-0 scale-100" : "-rotate-90 scale-0")}
      />
      <Moon
        aria-hidden
        className={cn("absolute h-5 w-5 transition-transform duration-300", mode === "dark" ? "rotate-90 scale-0" : "rotate-0 scale-100")}
      />
    </button>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang } = useStudio();
  const items = [
    { id: "bn", label: "বাংলা" },
    { id: "en", label: "EN" },
  ] as const;
  return (
    <div role="group" aria-label="Language" className={cn("apex-hairline inline-flex rounded-full bg-card p-0.5", className)}>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          aria-pressed={lang === it.id}
          onClick={() => setLang(it.id)}
          className={cn(
            "min-h-11 min-w-11 rounded-full px-3 text-[0.8125rem] font-semibold transition-colors",
            lang === it.id ? "bg-accent text-accent-on" : "text-ink-soft",
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

/* =====================================================================
   Booking: clipboard first, then hand off to WhatsApp, Messenger or the dialer.
   ===================================================================== */

const TOAST_COPIED = bi("অ্যাপয়েন্টমেন্ট স্লিপ কপি হয়েছে, চ্যাটে পেস্ট করুন", "Appointment slip copied, paste it in the chat");
const TOAST_CALL = bi("স্লিপ কপি হয়েছে, ক্লিনিকে কল হচ্ছে", "Slip copied, calling the clinic");
const TOAST_FAILED = bi("কপি করা যায়নি, নিচের বাটন থেকে সরাসরি বার্তা পাঠান", "Could not copy, please type your request in the chat");

export function useBooking() {
  const { lang, intent, slot, getQuote, pushToast, t } = useStudio();

  const slip = useCallback((): string => {
    const quote = getQuote();
    return buildSlip({ lang, service: intent, quote: quote && quote.service === intent ? quote : null, slot });
  }, [lang, intent, slot, getQuote]);

  const send = useCallback(
    (channel: ChannelId, messageOverride?: string): Promise<boolean> => {
      const message = messageOverride ?? slip();
      /* The clipboard write starts synchronously inside the tap handler. */
      const copied = copyText(message);
      vibrate(10);
      pushToast(t(channel === "call" ? TOAST_CALL : TOAST_COPIED));
      copied.then((ok) => {
        if (!ok) pushToast(t(TOAST_FAILED));
      });
      if (channel === "call") dial(channelUrl("call", message));
      else openExternal(channelUrl(channel, message));
      return copied;
    },
    [slip, pushToast, t],
  );

  return { send, slip };
}

/* Channel-aware two pill capsule pinned to the thumb zone on phones. */
export function AdaptiveMobileDock() {
  const { channelPreset, t } = useStudio();
  const { send } = useBooking();
  const layout = CHANNEL_LAYOUT[channelPreset];
  const pills: readonly ChannelId[] = [layout.primary, layout.secondary];
  const aria = (ch: ChannelId): string => (ch === "call" ? t(bi("ক্লিনিকে কল করুন", "Call the clinic")) : `${t(bi("বুক করুন", "Book on"))} ${t(CHANNEL_LABEL[ch])}`);
  return (
    <nav
      aria-label={t(bi("দ্রুত বুকিং", "Quick booking"))}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="apex-float apex-rim grid grid-cols-2 gap-1.5 rounded-full p-1.5 backdrop-blur-md">
        {pills.map((ch, i) => (
          <button
            key={ch}
            type="button"
            aria-label={aria(ch)}
            onClick={() => {
              void send(ch);
            }}
            className={cn(
              "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full text-[0.9375rem] font-semibold transition-transform duration-[120ms] active:translate-y-[1px] active:scale-[0.97]",
              i === 0
                ? "bg-accent text-accent-on shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]"
                : "bg-transparent text-ink",
            )}
          >
            <ChannelGlyph channel={ch} className="h-5 w-5" />
            {t(CHANNEL_LABEL[ch])}
          </button>
        ))}
      </div>
    </nav>
  );
}

export function ToastHost() {
  const { toast } = useStudio();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[65] mx-auto flex max-w-md justify-center md:bottom-6"
    >
      {toast ? (
        <motion.div
          key={toast.id}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={SPRING}
          className="apex-modal apex-rim rounded-2xl px-4 py-3 text-[0.8125rem] font-medium leading-[1.5] text-ink"
        >
          {toast.text}
        </motion.div>
      ) : null}
    </div>
  );
}

/* Booking buttons used by the hero and the calculator. */
export function ChannelButtons({
  primaryLabel,
  reserveLabels,
  message,
  className,
}: {
  primaryLabel: string;
  reserveLabels?: readonly string[];
  message?: () => string;
  className?: string;
}) {
  const { channelPreset, t } = useStudio();
  const { send } = useBooking();
  const layout = CHANNEL_LAYOUT[channelPreset];
  const go = (ch: ChannelId): void => {
    void send(ch, message?.());
  };
  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center", className)}>
      <TactileButton
        variant="primary"
        label={primaryLabel}
        reserveLabels={reserveLabels}
        icon={<ChannelGlyph channel={layout.primary} className="h-5 w-5" />}
        onPress={() => go(layout.primary)}
        className="w-full sm:w-auto"
      />
      <div className="flex items-center gap-2">
        <TactileButton
          variant="secondary"
          label={t(CHANNEL_LABEL[layout.secondary])}
          icon={<ChannelGlyph channel={layout.secondary} className="h-5 w-5" />}
          onPress={() => go(layout.secondary)}
          className="flex-1 sm:flex-none"
        />
        {layout.extraCall ? (
          <a
            href={CLINIC.contacts.call.url}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-3 text-[0.9375rem] font-semibold text-accent underline-offset-4 hover:underline"
          >
            <ChannelGlyph channel="call" className="h-5 w-5" />
            {t(CHANNEL_LABEL.call)}
          </a>
        ) : null}
      </div>
    </div>
  );
}

/* =====================================================================
   Retention and zero CLS telemetry loaders
   ===================================================================== */

export function ScrollProgressHairline() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: scrollYProgress, transformOrigin: "left" }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-accent will-change-transform"
    />
  );
}

export function ZeroClsSkeletonCard({
  aspect = "16 / 10",
  className,
  label = "Loading",
}: {
  aspect?: string;
  className?: string;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      style={{ aspectRatio: aspect }}
      className={cn("apex-shimmer w-full rounded-3xl bg-recessed", className)}
    />
  );
}

const GLYPHS = "0123456789ABCDEFGHJKLMNPRSTUVWXYZ#%+*";

/* Fixed ch width, mono tabular digits. The text node is mutated in place, React state is never touched. */
export function ZeroClsScrambleTelemetry({
  value,
  widthCh,
  className,
}: {
  value: string;
  widthCh: number;
  className?: string;
}) {
  const holder = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const el = holder.current;
    const node = el?.firstChild;
    if (!el || !node || value.length === 0) return;
    node.nodeValue = value;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;
    let raf = 0;
    let observer: IntersectionObserver | null = null;
    const run = (): void => {
      const start = performance.now();
      const duration = 650;
      const frame = (now: number): void => {
        const progress = Math.min(1, (now - start) / duration);
        const locked = Math.floor(progress * value.length);
        let out = "";
        for (let i = 0; i < value.length; i += 1) {
          const ch = value.charAt(i);
          const scramblable = /[A-Za-z0-9]/.test(ch);
          out += i < locked || !scramblable ? ch : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
        node.nodeValue = progress >= 1 ? value : out;
        if (progress < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer?.disconnect();
        run();
      }
    });
    observer.observe(el);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span
      ref={holder}
      aria-label={value}
      style={{ minWidth: `${widthCh}ch` }}
      className={cn("inline-block whitespace-nowrap font-mono tabular-nums", className)}
    >
      {value}
    </span>
  );
}
