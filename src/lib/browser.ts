/* Browser helpers: storage, clipboard, haptics, view transitions, event bus.
   Nothing here runs during SSR unless it is called from an effect or an event handler. */

import { useEffect, useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { clampUnits, isArchChoice, isServiceId, isTriageArea, type TriagePayload } from "./clinic";

export const STORAGE_KEYS = {
  studio: "apex.studio.v1",
  triage: "apex.triage.v1",
  calc: "apex.calc.v1",
} as const;

export const TRIAGE_EVENT = "apex:triage";

export interface Point {
  x: number;
  y: number;
}

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter((p): p is string => typeof p === "string" && p.length > 0).join(" ");
}

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/* ---------- Safe storage ---------- */

type StorageKind = "local" | "session";

function store(kind: StorageKind): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function safeGet(kind: StorageKind, key: string): string | null {
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function safeSet(kind: StorageKind, key: string, value: string): void {
  try {
    store(kind)?.setItem(key, value);
  } catch {
    /* private mode or quota: ignore */
  }
}

export function safeRemove(kind: StorageKind, key: string): void {
  try {
    store(kind)?.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function readJson(kind: StorageKind, key: string): unknown {
  const raw = safeGet(kind, key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/* ---------- Device feedback ---------- */

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function vibrate(ms: number): void {
  try {
    if (typeof navigator !== "undefined") navigator.vibrate?.(ms);
  } catch {
    /* unsupported */
  }
}

function legacyCopy(text: string): boolean {
  if (typeof document === "undefined") return false;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "-9999px";
  area.style.fontSize = "16px";
  document.body.appendChild(area);
  let ok = false;
  try {
    area.select();
    area.setSelectionRange(0, text.length);
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

/* Call this directly inside the tap handler: the clipboard write starts synchronously. */
export function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      return navigator.clipboard.writeText(text).then(
        () => true,
        () => legacyCopy(text),
      );
    } catch {
      return Promise.resolve(legacyCopy(text));
    }
  }
  return Promise.resolve(legacyCopy(text));
}

export function openExternal(url: string): void {
  if (typeof window === "undefined") return;
  window.open(url, "_blank", "noopener,noreferrer");
}

/* tel: links never use a new window. */
export function dial(url: string): void {
  if (typeof window === "undefined") return;
  window.location.href = url;
}

/* ---------- Radial View Transition ---------- */

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}
interface ViewTransitionDocument {
  startViewTransition?: (update: () => void) => ViewTransitionLike;
}

export function originFromEvent(event: { currentTarget: Element }): Point {
  const r = event.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function runRadialTransition(update: () => void, origin?: Point): void {
  const doc = document as unknown as ViewTransitionDocument;
  if (typeof doc.startViewTransition !== "function" || prefersReducedMotion()) {
    update();
    return;
  }
  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  try {
    const transition = doc.startViewTransition(() => {
      flushSync(update);
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    transition.finished.catch(() => {});
  } catch {
    update();
  }
}

/* ---------- Debounce and URL sync ---------- */

export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  cancel: () => void;
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait: number): Debounced<A> {
  let timer: number | null = null;
  const wrapped = (...args: A): void => {
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      fn(...args);
    }, wait);
  };
  wrapped.cancel = (): void => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  };
  return wrapped;
}

/* Safari throttles replaceState, so callers debounce before this. */
export function replaceQuery(params: Record<string, string>): void {
  try {
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  } catch {
    /* ignore */
  }
}

/* ---------- Triage event bus (hero to calculator) ---------- */

export function isTriagePayload(v: unknown): v is TriagePayload {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    isServiceId(o.service) &&
    typeof o.units === "number" &&
    isArchChoice(o.arch) &&
    (o.area === null || isTriageArea(o.area))
  );
}

export function emitTriage(payload: TriagePayload): void {
  if (typeof window === "undefined") return;
  const safe: TriagePayload = { ...payload, units: clampUnits(payload.units) };
  safeSet("session", STORAGE_KEYS.triage, JSON.stringify(safe));
  window.dispatchEvent(new CustomEvent<TriagePayload>(TRIAGE_EVENT, { detail: safe }));
}

export function subscribeTriage(handler: (payload: TriagePayload) => void): () => void {
  const listener = (event: Event): void => {
    const detail: unknown = (event as CustomEvent<unknown>).detail;
    if (isTriagePayload(detail)) handler(detail);
  };
  window.addEventListener(TRIAGE_EVENT, listener);
  return () => window.removeEventListener(TRIAGE_EVENT, listener);
}

export function consumeStoredTriage(): TriagePayload | null {
  const stored = readJson("session", STORAGE_KEYS.triage);
  safeRemove("session", STORAGE_KEYS.triage);
  return isTriagePayload(stored) ? stored : null;
}
