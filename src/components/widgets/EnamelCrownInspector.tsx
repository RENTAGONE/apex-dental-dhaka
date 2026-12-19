"use client";

import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { DrawPath } from "@/components/icons/DentalIcons";
import { useStudio } from "@/components/studio/StudioProvider";
import { clamp, cn, useIsoLayoutEffect, vibrate } from "@/lib/browser";
import { COPY, ILLUSTRATIVE_EN, bi } from "@/lib/clinic";

const L = {
  title: bi("এনামেল ও ক্রাউন লেয়ার ইন্সপেক্টর", "Enamel & Crown Layer Inspector"),
  sub: bi("একটি মোলারের ক্রস সেকশনে ক্ষয় ও পুনর্গঠনের পার্থক্য দেখুন।", "Compare a worn molar with its restored version in cross-section."),
  before: bi("এনামেল ক্ষয় ও গভীর ক্যারিস অংশ", "Enamel Wear & Deep Caries Zone"),
  after: bi("নিখুঁত রুট ক্যানেল সিল ও জিরকোনিয়া ক্রাউন রিস্টোরেশন", "Precision Root Canal Seal & Zirconia Crown Restoration"),
  hintHover: bi("দাঁতের ওপর পয়েন্টার সরান, লেন্সের ভেতরে রিস্টোর করা রূপ দেখা যাবে।", "Move the pointer over the tooth, the lens reveals the restored version."),
  hintTouch: bi("দাঁতের ওপর আঙুল টানুন বা নিচের প্রিসেট ব্যবহার করুন।", "Drag across the tooth or use the presets below."),
  slider: bi("রিস্টোরেশন প্রকাশের মাত্রা", "Restoration reveal"),
  stage: bi("মোলার ক্রস সেকশন ইন্সপেক্টর", "Molar cross-section inspector"),
  restored: bi("রিস্টোর করা", "Restored"),
  worn: bi("ক্ষয়প্রাপ্ত", "Worn"),
};

const E = "M96 196C84 140 96 86 134 70c22-8 42 10 66 14 24-4 44-22 66-14 38 16 50 70 38 126-4 24-18 40-38 46H134c-20-6-34-22-38-46z";
const WORN = "M96 196C90 160 94 130 106 112L140 100 168 112 200 104 232 112 262 100 294 112c12 18 16 48 10 84-4 24-18 40-38 46H134c-20-6-34-22-38-46z";
const ROOT = "M134 242h132c0 50 10 108 0 156-6 26-30 26-34 2-6-44-18-88-32-112-14 24-26 68-32 112-4 24-28 24-34-2-10-48 0-106 0-156z";
const DENTIN = "M116 196C106 146 116 102 144 90c18-6 36 10 56 14 20-4 38-20 56-14 28 12 38 56 28 106-4 18-14 28-30 30H146c-16-2-26-12-30-30z";
const PULP = "M150 196c0-46 26-68 50-66s50 20 50 66c0 12-10 18-22 18h-56c-12 0-22-6-22-18z";
const CANAL_L = "M178 214C174 262 160 330 151 394";
const CANAL_R = "M222 214C226 262 240 330 249 394";
const CARIES = "M128 120c14-12 40-6 46 14 6 22-4 48-22 56-16 8-32-14-28-42 0-8 2-18 4-28z";
const CARIES_PATH = "M168 170c8 16 10 26 8 38";

function Backdrop({ pid }: { pid: string }) {
  return (
    <>
      <defs>
        <pattern id={pid} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" className="fill-ink/20" />
          <circle cx="10" cy="9" r="1.2" className="fill-ink/15" />
        </pattern>
      </defs>
      <rect width="400" height="440" className="fill-card" />
      <path d="M0 268h400v172H0z" className="fill-recessed" />
      <path d="M0 268h400v172H0z" fill={`url(#${pid})`} />
      <path d="M0 252C60 248 100 260 134 244V272H0zM400 252C340 248 300 260 266 244V272H400z" className="fill-accent-alt/20 stroke-accent-alt/50" strokeWidth="1.5" />
    </>
  );
}

function BeforeLayer({ pid, clipId }: { pid: string; clipId: string }) {
  return (
    <svg viewBox="0 0 400 440" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
      <Backdrop pid={pid} />
      <path d={ROOT} className="fill-recessed stroke-ink/50" strokeWidth="2" />
      <defs>
        <clipPath id={clipId}>
          <path d={WORN} />
        </clipPath>
      </defs>
      <path d={E} className="fill-none stroke-ink/25" strokeWidth="1.5" strokeDasharray="5 5" />
      <path d={WORN} className="fill-card stroke-ink/60" strokeWidth="2.5" />
      <path d={DENTIN} clipPath={`url(#${clipId})`} className="fill-accent-alt/15" />
      <path d="M112 120L140 98 168 112 196 96 226 112 258 98 288 124" className="fill-none stroke-ink/40" strokeWidth="2" strokeLinecap="round" />
      <path d={PULP} className="fill-accent-alt/35 stroke-accent-alt" strokeWidth="2" />
      <path d={CANAL_L} className="fill-none stroke-accent-alt/80" strokeWidth="4" strokeDasharray="6 6" strokeLinecap="round" />
      <path d={CANAL_R} className="fill-none stroke-accent-alt/80" strokeWidth="4" strokeDasharray="6 6" strokeLinecap="round" />
      <path d={CARIES} className="fill-ink/55" />
      <path d={CARIES_PATH} className="fill-none stroke-ink/60" strokeWidth="2.5" strokeDasharray="4 5" strokeLinecap="round" />
      <ellipse cx="200" cy="416" rx="14" ry="6" className="fill-ink/25" />
    </svg>
  );
}

function AfterLayer({ pid }: { pid: string }) {
  return (
    <svg viewBox="0 0 400 440" className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
      <Backdrop pid={pid} />
      <path d={ROOT} className="fill-recessed stroke-ink/50" strokeWidth="2" />
      <path d={CANAL_L} className="fill-none stroke-accent-alt" strokeWidth="6" strokeLinecap="round" />
      <path d={CANAL_R} className="fill-none stroke-accent-alt" strokeWidth="6" strokeLinecap="round" />
      <path d={E} className="fill-card stroke-accent" strokeWidth="3" />
      <DrawPath animated d={E} className="fill-none stroke-accent" strokeWidth="3" />
      <path d={DENTIN} className="fill-accent/10 stroke-accent/40" strokeWidth="1.5" strokeDasharray="5 5" />
      <path d={PULP} className="fill-accent-alt/30 stroke-accent-alt" strokeWidth="2" />
      <path d="M134 232h132" className="fill-none stroke-accent" strokeWidth="2" strokeLinecap="round" />
      <path d="M130 98c-10 32-12 62-6 90" className="fill-none stroke-ink/25" strokeWidth="3" strokeLinecap="round" />
      <circle cx="151" cy="396" r="4" className="fill-accent" />
      <circle cx="249" cy="396" r="4" className="fill-accent" />
    </svg>
  );
}

export function EnamelCrownInspector() {
  const { t, lang } = useStudio();
  const stageRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const rafRef = useRef(0);
  const pointRef = useRef({ x: 0, y: 0 });
  const uid = useId().replace(/:/g, "");
  const pidBefore = `apexBoneA${uid}`;
  const pidAfter = `apexBoneB${uid}`;
  const clipId = `apexWorn${uid}`;

  const writeLens = (x: number, y: number): void => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  useIsoLayoutEffect(() => {
    const center = (): void => {
      const el = stageRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      pointRef.current = { x: r.width / 2, y: r.height / 2 };
      writeLens(r.width / 2, r.height / 2);
    };
    center();
    window.addEventListener("resize", center);
    return () => {
      window.removeEventListener("resize", center);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const applySplit = (pct: number): void => {
    const el = stageRef.current;
    if (!el) return;
    const v = clamp(pct, 0, 100);
    el.style.setProperty("--split", `${v}%`);
    if (rangeRef.current) rangeRef.current.value = String(Math.round(v));
  };

  const flush = (): void => {
    rafRef.current = 0;
    writeLens(pointRef.current.x, pointRef.current.y);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>): void => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (e.pointerType === "touch") {
      if (e.buttons === 0) return;
      applySplit(((e.clientX - r.left) / r.width) * 100);
      return;
    }
    pointRef.current = { x: clamp(e.clientX - r.left, 0, r.width), y: clamp(e.clientY - r.top, 0, r.height) };
    if (rafRef.current === 0) rafRef.current = requestAnimationFrame(flush);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>): void => {
    if (e.pointerType !== "touch") return;
    const el = stageRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    applySplit(((e.clientX - r.left) / r.width) * 100);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    const hover = window.matchMedia("(hover: hover)").matches;
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (dir === 0) return;
    e.preventDefault();
    const el = stageRef.current;
    if (!el) return;
    if (hover) {
      const r = el.getBoundingClientRect();
      const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
      const p = pointRef.current;
      pointRef.current = vertical
        ? { x: p.x, y: clamp(p.y + dir * 24, 0, r.height) }
        : { x: clamp(p.x + dir * 24, 0, r.width), y: p.y };
      writeLens(pointRef.current.x, pointRef.current.y);
    } else {
      const current = Number(rangeRef.current?.value ?? 50);
      applySplit(current + dir * 5);
    }
  };

  return (
    <div className="apex-card rounded-3xl p-5 md:p-7">
      <h2 className="font-display text-xl font-semibold leading-[1.35] text-ink md:text-2xl">{t(L.title)}</h2>
      <p className="mt-1 text-[0.875rem] leading-[1.65] text-ink-soft">{t(L.sub)}</p>

      <div
        ref={stageRef}
        role="group"
        tabIndex={0}
        aria-label={t(L.stage)}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        className="apex-inspector apex-hairline mt-4 aspect-[10/11] w-full rounded-2xl bg-card"
      >
        <BeforeLayer pid={pidBefore} clipId={clipId} />
        <div className="apex-inspector-after absolute inset-0">
          <AfterLayer pid={pidAfter} />
        </div>
        <div className="apex-inspector-split-line" aria-hidden />
        <div className="apex-inspector-lens" aria-hidden />
      </div>

      <div className="apex-touch-only mt-3 space-y-2">
        <label htmlFor={`${uid}-split`} className="block text-[0.8125rem] font-semibold text-ink-soft">
          {t(L.slider)}
        </label>
        <input
          id={`${uid}-split`}
          ref={rangeRef}
          type="range"
          min={0}
          max={100}
          step={1}
          defaultValue={50}
          onInput={(e) => applySplit(Number(e.currentTarget.value))}
          style={{ accentColor: "rgb(var(--accent-primary))" }}
          className="h-11 w-full cursor-pointer"
        />
        <div className="grid grid-cols-3 gap-2">
          {[0, 50, 100].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                vibrate(8);
                applySplit(v);
              }}
              className="apex-hairline apex-num min-h-11 rounded-xl bg-card text-[0.875rem] font-semibold text-ink active:scale-[0.97]"
            >
              {v}%
            </button>
          ))}
        </div>
      </div>

      <p className="mt-3 text-[0.8125rem] leading-[1.6] text-ink-soft">
        <span className="apex-hint-hover">{t(L.hintHover)}</span>
        <span className="apex-hint-touch">{t(L.hintTouch)}</span>
      </p>

      <ul className="mt-3 space-y-2">
        <li className="flex items-start gap-2 text-[0.8125rem] leading-[1.55] text-ink">
          <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-ink/55" />
          <span><span className="font-semibold">{t(L.worn)}:</span> {t(L.before)}</span>
        </li>
        <li className="flex items-start gap-2 text-[0.8125rem] leading-[1.55] text-ink">
          <span aria-hidden className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
          <span><span className="font-semibold">{t(L.restored)}:</span> {t(L.after)}</span>
        </li>
      </ul>
      <p className={cn("mt-3 text-[0.75rem] leading-[1.6] text-ink-soft")}>
        {ILLUSTRATIVE_EN}
        {lang === "bn" ? <span className="block">{COPY.schematicNote.bn}</span> : null}
      </p>
    </div>
  );
}
