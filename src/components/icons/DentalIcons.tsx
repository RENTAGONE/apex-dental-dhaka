"use client";

import { useId, type CSSProperties, type ReactElement, type ReactNode, type SVGProps } from "react";
import { cn } from "@/lib/browser";
import type { ChannelId, ServiceId, TriageArea } from "@/lib/clinic";

/* Bespoke geometric dental glyphs. Motion is CSS only (stroke-dashoffset keyframes in tokens.css),
   and every drawn element carries pathLength="1" as a plain SVG attribute. */

interface IconProps {
  className?: string;
  animated?: boolean;
  title?: string;
}

interface DrawProps extends SVGProps<SVGPathElement> {
  animated?: boolean;
  delay?: number;
}

export function DrawPath({ animated = false, delay = 0, className, style, ...rest }: DrawProps) {
  const merged: CSSProperties | undefined = animated ? { ...style, animationDelay: `${delay}ms` } : style;
  return <path pathLength={1} className={cn(animated && "apex-stroke", className)} style={merged} {...rest} />;
}

function Frame({ className, title, children }: { className?: string; title?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function ApexMark({ className, animated, title }: IconProps) {
  return (
    <Frame className={className} title={title}>
      <DrawPath animated={animated} d="M6 8.2C6 5.9 7.8 4 10 4c.8 0 1.4.3 2 .6.6-.3 1.2-.6 2-.6 2.2 0 4 1.9 4 4.2 0 2-1 3.4-1.4 5.4-.3 1.6-.5 5.4-2 5.4s-1.2-3.2-2.6-3.2-1.1 3.2-2.6 3.2S7.7 15.2 7.4 13.6C7 11.6 6 10.2 6 8.2z" />
      <DrawPath animated={animated} delay={200} d="M9.5 10 12 7.5 14.5 10" />
    </Frame>
  );
}

export function ImplantIcon({ className, animated, title }: IconProps) {
  return (
    <Frame className={className} title={title}>
      <DrawPath animated={animated} d="M7.5 4.5h9v4a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" />
      <DrawPath animated={animated} delay={150} d="M10 10.5V12M14 10.5V12" />
      <DrawPath animated={animated} delay={250} d="M9.5 12h5l-.8 8h-3.4z" />
      <DrawPath animated={animated} delay={400} d="M9.9 14.5h4.2M9.8 16.5h4.4M9.6 18.5h4.8" />
    </Frame>
  );
}

export function AlignerIcon({ className, animated, title }: IconProps) {
  return (
    <Frame className={className} title={title}>
      <DrawPath animated={animated} d="M3.5 16.5C3.5 10.5 7.2 6.5 12 6.5s8.5 4 8.5 10" />
      <DrawPath animated={animated} delay={150} d="M6.5 14.5v2.5M9.5 12v3M14.5 12v3M17.5 14.5v2.5" />
      <DrawPath animated={animated} delay={300} d="M2.5 19h19" />
    </Frame>
  );
}

export function RootCanalIcon({ className, animated, title }: IconProps) {
  return (
    <Frame className={className} title={title}>
      <DrawPath animated={animated} d="M6.5 6.8C6.5 5.3 7.6 4 9.1 4c1 0 1.6.5 2.9.5s1.9-.5 2.9-.5c1.5 0 2.6 1.3 2.6 2.8 0 2-1 3.5-1.2 6-.2 2.4-.7 6.2-2 6.2-1.2 0-1.3-3-2.3-3s-1.1 3-2.3 3c-1.3 0-1.8-3.8-2-6.2C7.5 10.3 6.5 8.8 6.5 6.8z" />
      <DrawPath animated={animated} delay={250} d="M10.5 9.5c0 3-.4 5-.8 7M13.5 9.5c0 3 .4 5 .8 7" />
    </Frame>
  );
}

export function ScalingIcon({ className, animated, title }: IconProps) {
  return (
    <Frame className={className} title={title}>
      <DrawPath animated={animated} d="M4.5 9c0-2.1 1.6-3.7 3.6-3.7.8 0 1.3.3 1.9.5.6-.2 1.1-.5 1.9-.5 2 0 3.6 1.6 3.6 3.7 0 1.8-.9 3-1.2 4.9-.3 1.8-.4 5-1.7 5s-1-2.7-2.6-2.7-1.2 2.7-2.6 2.7-1.4-3.2-1.7-5C5.4 12 4.5 10.8 4.5 9z" />
      <DrawPath animated={animated} delay={250} d="M18.5 3.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
      <DrawPath animated={animated} delay={400} d="M19 13.5l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z" />
    </Frame>
  );
}

const SERVICE_ICON: Record<ServiceId, (p: IconProps) => ReactElement> = {
  "titanium-dental-implant": ImplantIcon,
  "clear-aligners-braces": AlignerIcon,
  "rotary-root-canal-crown": RootCanalIcon,
  "ultrasonic-scaling-whitening": ScalingIcon,
};

export function ServiceIcon({ id, ...rest }: IconProps & { id: ServiceId }) {
  const Icon = SERVICE_ICON[id];
  return <Icon {...rest} />;
}

export function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M9.3 8.8c.2-.4.5-.4.7-.4l.6 1c.1.3 0 .5-.2.7l-.4.5c.6 1.2 1.6 2.1 2.8 2.7l.5-.5c.2-.2.5-.3.7-.1l1 .5c.1.3 0 .6-.2.9-.5.6-1.3.8-2 .5-2.2-.8-3.9-2.5-4.6-4.7-.1-.5 0-.9.3-1.3z" />
    </Frame>
  );
}

export function MessengerGlyph({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M7.5 14l3.2-3.4 2 1.8 3.3-1.8-3.2 3.4-2-1.8z" />
    </Frame>
  );
}

export function CallGlyph({ className }: { className?: string }) {
  return (
    <Frame className={className}>
      <path d="M5 4.5h3.5l1.5 4-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 4 1.5V18a1.5 1.5 0 0 1-1.5 1.5C10.6 19.5 4.5 13.4 4.5 6A1.5 1.5 0 0 1 5 4.5z" />
    </Frame>
  );
}

export function ChannelGlyph({ channel, className }: { channel: ChannelId; className?: string }) {
  if (channel === "whatsapp") return <WhatsAppGlyph className={className} />;
  if (channel === "messenger") return <MessengerGlyph className={className} />;
  return <CallGlyph className={className} />;
}

/* ---------- Dental arch glyph for the triage card ---------- */

const ARCH_STEPS = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function archPoint(index: number, upper: boolean): { x: number; y: number } {
  const phi = ((15 + (index * 150) / 7) * Math.PI) / 180;
  const x = 24 - 18 * Math.cos(phi);
  const y = upper ? 19 - 12 * Math.sin(phi) : 21 + 12 * Math.sin(phi);
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
}

function toothActive(area: TriageArea | null, upper: boolean, index: number): boolean {
  if (area === null || area === "both") return true;
  if (area === "upper") return upper;
  if (area === "lower") return !upper;
  const [arch, side] = area.split("-");
  if ((arch === "upper") !== upper) return false;
  /* The left half of the drawing is the patient's right side. */
  return side === "right" ? index < 4 : index >= 4;
}

export function ArchGlyph({ area, className }: { area: TriageArea | null; className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      {[true, false].flatMap((upper) =>
        ARCH_STEPS.map((i) => {
          const p = archPoint(i, upper);
          const on = toothActive(area, upper, i);
          return <circle key={`${upper ? "u" : "l"}${i}`} cx={p.x} cy={p.y} r={2.3} opacity={on ? 1 : 0.2} />;
        }),
      )}
    </svg>
  );
}

/* ---------- Titanium implant and zirconia crown cross-section ---------- */

export interface ImplantSchematicProps {
  className?: string;
  label: string;
}

export function ImplantSchematic({ className, label }: ImplantSchematicProps) {
  const pid = `bone${useId().replace(/:/g, "")}`;
  const threads = Array.from({ length: 9 }, (_, i) => {
    const y = 218 + i * 14;
    const hw = 22 - ((y - 204) * 10) / 136;
    return { y, x1: 180 - hw - 5, x2: 180 + hw + 5 };
  });
  return (
    <svg viewBox="0 0 360 400" className={className} role="img" aria-label={label} focusable="false">
      <defs>
        <pattern id={pid} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1" className="fill-ink/20" />
          <circle cx="10" cy="9" r="1.2" className="fill-ink/15" />
        </pattern>
      </defs>
      <rect x="20" y="204" width="320" height="188" rx="18" className="fill-recessed" />
      <rect x="20" y="204" width="320" height="188" rx="18" fill={`url(#${pid})`} />
      <path d="M20 222V204h320v18" className="fill-none stroke-ink/35" strokeWidth="2" />
      <path d="M20 198C80 192 124 204 158 190L158 208 20 208Z" className="fill-accent-alt/20 stroke-accent-alt/50" strokeWidth="1.5" />
      <path d="M340 198C280 192 236 204 202 190L202 208 340 208Z" className="fill-accent-alt/20 stroke-accent-alt/50" strokeWidth="1.5" />
      <path d="M158 204h44l-10 136c-2 16-8 22-12 22s-10-6-12-22z" className="fill-accent/15 stroke-accent" strokeWidth="2" />
      {threads.map((t, i) => (
        <path key={t.y} d={`M${t.x1} ${t.y + 5}L${t.x2} ${t.y - 1}`} pathLength={1} className="apex-stroke stroke-accent/80" style={{ animationDelay: `${300 + i * 60}ms` }} strokeWidth="2" strokeLinecap="round" fill="none" />
      ))}
      <path d="M166 204h28l-4-36h-20z" className="fill-accent-alt/30 stroke-accent-alt" strokeWidth="2" />
      <path d="M128 172C120 132 130 96 156 86c12-4 18 8 24 10 6-2 12-14 24-10 26 10 36 46 28 86-2 14-12 22-26 24h-52c-14-2-24-10-26-24z" pathLength={1} className="apex-stroke fill-card stroke-accent" strokeWidth="2.5" />
      <path d="M146 100c-8 22-10 44-6 62" pathLength={1} className="apex-stroke fill-none stroke-ink/25" style={{ animationDelay: "500ms" }} strokeWidth="2" strokeLinecap="round" />
      <g className="stroke-ink/40" strokeWidth="1.2" fill="none">
        <path d="M236 130h40M200 200h76M196 270h80M300 300h-24" />
      </g>
      <circle cx="236" cy="130" r="4" className="fill-accent" />
      <circle cx="200" cy="200" r="4" className="fill-accent-alt" />
      <circle cx="196" cy="270" r="4" className="fill-accent/50 stroke-accent" strokeWidth="1.5" />
      <circle cx="300" cy="300" r="4" className="fill-recessed stroke-ink/50" strokeWidth="1.5" />
    </svg>
  );
}
