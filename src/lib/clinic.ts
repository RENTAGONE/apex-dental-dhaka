/* Apex Dental & Implant Studio: clinic data, pricing engine and message builders.
   DNA P15-S00-H06-N04-M09-F05-O04. Pure TypeScript, no browser APIs, safe on the server. */

export type Lang = "bn" | "en";

export interface Bi {
  readonly bn: string;
  readonly en: string;
}

export function bi(bn: string, en: string): Bi {
  return { bn, en };
}

/* ---------- Id unions and guards ---------- */

export const PALETTE_IDS = ["clinical-porcelain", "botanical-derm", "serene-ivf", "obsidian-gala"] as const;
export type PaletteId = (typeof PALETTE_IDS)[number];

export const HERO_IDS = ["editorial-split", "swiss-ledger", "clinical-focus"] as const;
export type HeroArchetype = (typeof HERO_IDS)[number];

export const CHANNEL_PRESET_IDS = ["whatsapp-call", "whatsapp-messenger", "messenger-call"] as const;
export type ChannelPreset = (typeof CHANNEL_PRESET_IDS)[number];

export type ChannelId = "whatsapp" | "messenger" | "call";
export type ThemeMode = "light" | "dark";
export type PriceTier = "standard" | "premium";
export type ArchChoice = "single" | "both";
export type CalcMode = "per-tooth" | "full-arch";

export const PER_TOOTH_SERVICES = ["titanium-dental-implant", "rotary-root-canal-crown"] as const;
export type PerToothService = (typeof PER_TOOTH_SERVICES)[number];
export const ARCH_SERVICES = ["clear-aligners-braces", "ultrasonic-scaling-whitening"] as const;
export type ArchService = (typeof ARCH_SERVICES)[number];
export type ServiceId = PerToothService | ArchService;

export const SLOT_IDS = ["today-evening", "tomorrow-morning", "this-week"] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const QUADRANT_AREAS = ["upper-right", "upper-left", "lower-right", "lower-left"] as const;
export const ARCH_AREAS = ["upper", "lower", "both"] as const;
export type TriageArea = (typeof QUADRANT_AREAS)[number] | (typeof ARCH_AREAS)[number];

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}
export const isPaletteId = (v: unknown): v is PaletteId => isOneOf(PALETTE_IDS, v);
export const isHeroArchetype = (v: unknown): v is HeroArchetype => isOneOf(HERO_IDS, v);
export const isChannelPreset = (v: unknown): v is ChannelPreset => isOneOf(CHANNEL_PRESET_IDS, v);
export const isThemeMode = (v: unknown): v is ThemeMode => v === "light" || v === "dark";
export const isLang = (v: unknown): v is Lang => v === "bn" || v === "en";
export const isPriceTier = (v: unknown): v is PriceTier => v === "standard" || v === "premium";
export const isArchChoice = (v: unknown): v is ArchChoice => v === "single" || v === "both";
export const isPerToothService = (v: unknown): v is PerToothService => isOneOf(PER_TOOTH_SERVICES, v);
export const isArchService = (v: unknown): v is ArchService => isOneOf(ARCH_SERVICES, v);
export const isServiceId = (v: unknown): v is ServiceId => isPerToothService(v) || isArchService(v);
export const isSlotId = (v: unknown): v is SlotId => isOneOf(SLOT_IDS, v);
export const isTriageArea = (v: unknown): v is TriageArea => isOneOf(QUADRANT_AREAS, v) || isOneOf(ARCH_AREAS, v);

/* ---------- Clinic facts ---------- */

export const CLINIC = {
  slug: "apex-dental-dhaka",
  name: bi("অ্যাপেক্স ডেন্টাল ও ইমপ্ল্যান্ট স্টুডিও", "Apex Dental & Implant Studio"),
  badge: bi("নমুনা শোকেস", "Sample Showcase"),
  tagline: bi(
    "উত্তরা সেক্টর ৭ ও ধানমন্ডি, ঢাকা · ডেন্টাল ইমপ্ল্যান্ট, অর্থোডন্টিক্স ও মাইক্রোস্কোপিক রুট ক্যানেল",
    "Uttara Sector 7 & Dhanmondi, Dhaka · Dental Implants, Orthodontics & Microscopic Endodontics",
  ),
  location: bi("উত্তরা সেক্টর ৭ ও ধানমন্ডি, ঢাকা", "Uttara Sec-7 & Dhanmondi, Dhaka"),
  timezone: "Asia/Dhaka",
  utcOffsetMinutes: 360,
  hours: {
    openMinutes: 10 * 60 + 30,
    closeMinutes: 20 * 60 + 30,
    closedWeekday: 5,
    label: bi("শনি থেকে বৃহস্পতি, সকাল ১০:৩০ থেকে রাত ৮:৩০ (শুক্রবার বন্ধ)", "Sat to Thu, 10:30 AM to 8:30 PM (Friday closed)"),
  },
  contacts: {
    whatsapp: { number: "8801700000000", display: "+880 1700-000000", url: "https://wa.me/8801700000000" },
    messenger: { handle: "apexdentaldhaka", url: "https://m.me/apexdentaldhaka" },
    call: { tel: "+8801700000000", display: "+880 1700-000000", url: "tel:+8801700000000" },
  },
} as const;

/* ---------- Services (highest first for price anchoring) ---------- */

export interface ServiceDef {
  readonly id: ServiceId;
  readonly mode: CalcMode;
  readonly name: Bi;
  readonly chip: Bi;
  readonly scope: Bi;
  readonly recovery: Bi;
  readonly from: number;
  readonly recoveryMin: number;
  readonly recoveryMax: number;
}

export const SERVICES: readonly ServiceDef[] = [
  {
    id: "titanium-dental-implant", mode: "per-tooth",
    name: bi("টাইটানিয়াম ডেন্টাল ইমপ্ল্যান্ট", "Titanium Dental Implant"),
    chip: bi("টাইটানিয়াম ইমপ্ল্যান্ট", "Titanium Implant"),
    scope: bi("একটি দাঁতের সম্পূর্ণ সমাধান", "Single Tooth Complete"),
    recovery: bi("১ থেকে ২ দিন হালকা রিকভারি", "1 to 2 Days Mild Recovery"),
    from: 45000, recoveryMin: 1, recoveryMax: 2,
  },
  {
    id: "clear-aligners-braces", mode: "full-arch",
    name: bi("ক্লিয়ার অ্যালাইনার ও সিরামিক ব্রেসেস", "Clear Aligners & Ceramic Braces"),
    chip: bi("ক্লিয়ার অ্যালাইনার", "Clear Aligners"),
    scope: bi("পূর্ণ আর্চ অর্থোডন্টিক পরিকল্পনা", "Full Arch Orthodontic Plan"),
    recovery: bi("০ দিন ডাউনটাইম", "0 Days Downtime"),
    from: 35000, recoveryMin: 0, recoveryMax: 0,
  },
  {
    id: "rotary-root-canal-crown", mode: "per-tooth",
    name: bi("মাইক্রোস্কোপিক রুট ক্যানেল ও জিরকোনিয়া ক্রাউন", "Microscopic Root Canal & Zirconia Crown"),
    chip: bi("রুট ক্যানেল ও ক্রাউন", "Root Canal & Crown"),
    scope: bi("এক ভিজিটে, ব্যথা নিয়ন্ত্রিত", "Single-Visit Pain-Controlled"),
    recovery: bi("০ দিন ডাউনটাইম", "0 Days Downtime"),
    from: 6500, recoveryMin: 0, recoveryMax: 0,
  },
  {
    id: "ultrasonic-scaling-whitening", mode: "full-arch",
    name: bi("আল্ট্রাসনিক স্কেলিং ও লেজার হোয়াইটেনিং", "Ultrasonic Scaling & Laser Whitening"),
    chip: bi("স্কেলিং ও হোয়াইটেনিং", "Scaling & Whitening"),
    scope: bi("৪৫ মিনিটের হাইজিন প্রোটোকল", "45-Min Hygiene Protocol"),
    recovery: bi("০ দিন ডাউনটাইম", "0 Days Downtime"),
    from: 2000, recoveryMin: 0, recoveryMax: 0,
  },
];

export function getService(id: ServiceId): ServiceDef {
  const found = SERVICES.find((s) => s.id === id);
  return found ?? SERVICES[0];
}

/* ---------- Shared copy ---------- */

export const COPY = {
  heroTitle: bi("প্রতিটি দাঁতের জন্য মাপা, পরিকল্পিত চিকিৎসা", "A measured plan for every single tooth"),
  heroSub: bi(
    "উত্তরা ও ধানমন্ডিতে ডেন্টাল ইমপ্ল্যান্ট, অ্যালাইনার, মাইক্রোস্কোপিক রুট ক্যানেল ও হাইজিন কেয়ার। বুকিংয়ের আগেই শুরুর রেট দেখে নিন।",
    "Dental implants, aligners, microscopic root canals and hygiene care in Uttara and Dhanmondi. See starting rates before you book.",
  ),
  rateNote: bi("শুরুর রেট, ক্লিনিক্যাল এক্স-রে ও পরীক্ষার পর নিশ্চিত করা হয়", "Starting rates, confirmed after clinical X-ray/exam"),
  from: bi("শুরু", "From"),
  schematicNote: bi(
    "চিত্রটি বোঝানোর জন্য আঁকা ডেন্টাল স্কিম্যাটিক, কোনো রোগীর ফলাফল নয়",
    "Illustrative dental schematic, not a patient result",
  ),
  hoursNeutral: bi("সময়সূচি", "Hours"),
} as const;

export const ILLUSTRATIVE_EN = "Illustrative dental schematic, not a patient result";

export const CHANNEL_LABEL: Record<ChannelId, Bi> = {
  whatsapp: bi("হোয়াটসঅ্যাপ", "WhatsApp"),
  messenger: bi("মেসেঞ্জার", "Messenger"),
  call: bi("কল", "Call"),
};

export interface ChannelLayout {
  readonly primary: ChannelId;
  readonly secondary: ChannelId;
  readonly extraCall: boolean;
}

export const CHANNEL_LAYOUT: Record<ChannelPreset, ChannelLayout> = {
  "whatsapp-call": { primary: "whatsapp", secondary: "call", extraCall: false },
  "whatsapp-messenger": { primary: "whatsapp", secondary: "messenger", extraCall: true },
  "messenger-call": { primary: "messenger", secondary: "call", extraCall: false },
};

export const CHANNEL_OPTIONS: readonly { id: ChannelPreset; label: Bi; hint: Bi }[] = [
  { id: "whatsapp-call", label: bi("হোয়াটসঅ্যাপ + কল", "WhatsApp + Call"), hint: bi("ডিফল্ট", "Default") },
  { id: "whatsapp-messenger", label: bi("হোয়াটসঅ্যাপ + মেসেঞ্জার", "WhatsApp + Messenger"), hint: bi("দুটি চ্যাট বাটন ও একটি কল লিংক", "Two chat buttons plus a call link") },
  { id: "messenger-call", label: bi("মেসেঞ্জার + কল", "Messenger + Call"), hint: bi("ফেসবুক বিজ্ঞাপনের ভিজিটরদের জন্য", "For Facebook ad visitors") },
];

export const HERO_OPTIONS: readonly { id: HeroArchetype; label: Bi; hint: Bi }[] = [
  { id: "editorial-split", label: bi("এডিটোরিয়াল স্প্লিট", "Editorial Split"), hint: bi("ইমপ্ল্যান্ট স্কিম্যাটিক ও রেট তালিকা", "Implant schematic and rate list") },
  { id: "swiss-ledger", label: bi("সুইস লেজার", "Swiss Ledger"), hint: bi("সরাসরি ফি ম্যাট্রিক্স", "Exposed fee matrix") },
  { id: "clinical-focus", label: bi("ক্লিনিক্যাল ফোকাস", "Clinical Focus"), hint: bi("দাঁত ও আর্চ ট্রায়াজ কার্ড", "Tooth and arch triage card") },
];

export interface PaletteMeta {
  readonly id: PaletteId;
  readonly name: Bi;
  readonly canvas: string;
  readonly accent: string;
  readonly accentAlt: string;
}

export const PALETTES: readonly PaletteMeta[] = [
  { id: "clinical-porcelain", name: bi("ক্লিনিক্যাল পোর্সেলিন", "Clinical Porcelain"), canvas: "rgb(248 250 251)", accent: "rgb(13 116 144)", accentAlt: "rgb(180 142 92)" },
  { id: "botanical-derm", name: bi("বোটানিক্যাল সেজ", "Botanical Sage"), canvas: "rgb(250 248 245)", accent: "rgb(45 90 76)", accentAlt: "rgb(184 125 99)" },
  { id: "serene-ivf", name: bi("সেরিন ইনডিগো", "Serene Indigo"), canvas: "rgb(249 248 252)", accent: "rgb(79 70 156)", accentAlt: "rgb(196 135 122)" },
  { id: "obsidian-gala", name: bi("অবসিডিয়ান গোল্ড", "Obsidian Gold"), canvas: "rgb(250 248 244)", accent: "rgb(133 96 42)", accentAlt: "rgb(107 33 52)" },
];

export const SLOT_OPTIONS: readonly { id: SlotId; label: Bi }[] = [
  { id: "today-evening", label: bi("আজ সন্ধ্যায়", "Today evening") },
  { id: "tomorrow-morning", label: bi("আগামীকাল সকালে", "Tomorrow morning") },
  { id: "this-week", label: bi("এই সপ্তাহের মধ্যে", "This week") },
];

export const AREA_LABEL: Record<TriageArea, Bi> = {
  "upper-right": bi("উপরের ডান", "Upper right"),
  "upper-left": bi("উপরের বাম", "Upper left"),
  "lower-right": bi("নিচের ডান", "Lower right"),
  "lower-left": bi("নিচের বাম", "Lower left"),
  upper: bi("উপরের পাটি", "Upper arch"),
  lower: bi("নিচের পাটি", "Lower arch"),
  both: bi("দুই পাটি", "Both arches"),
};

export interface TriagePayload {
  service: ServiceId;
  units: number;
  arch: ArchChoice;
  area: TriageArea | null;
}

/* ---------- Number helpers ---------- */

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

export function bnDigits(value: string): string {
  return value.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function numText(n: number, lang: Lang): string {
  return lang === "bn" ? bnDigits(String(n)) : String(n);
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

export function toothCountText(n: number, lang: Lang): string {
  return lang === "bn" ? `${bnDigits(String(n))}টি দাঁত` : `${n} ${n === 1 ? "tooth" : "teeth"}`;
}

/* ---------- Pricing engine ---------- */

export const TOOTH_MIN = 1;
export const TOOTH_MAX = 6;

/* Editable assumptions. Starting rates are the Standard tier for one tooth or one arch. */
export const TIER_FACTOR: Record<PerToothService, Record<PriceTier, number>> = {
  "titanium-dental-implant": { standard: 1, premium: 1.4 },
  "rotary-root-canal-crown": { standard: 1, premium: 1.35 },
};
export const ARCH_FACTOR: Record<ArchService, Record<ArchChoice, number>> = {
  "clear-aligners-braces": { single: 1, both: 1.8 },
  "ultrasonic-scaling-whitening": { single: 1, both: 1.5 },
};

export const TIER_LABEL: Record<PriceTier, Bi> = {
  standard: bi("স্ট্যান্ডার্ড ক্লিনিক্যাল", "Standard Clinical"),
  premium: bi("সুইস টাইটানিয়াম / মনোলিথিক জিরকোনিয়া", "Swiss Titanium / Monolithic Zirconia"),
};

export interface QuoteInput {
  service: ServiceId;
  tier: PriceTier;
  units: number;
  arch: ArchChoice;
}

export interface Quote extends QuoteInput {
  unitAmount: number;
  amount: number;
  recoveryMin: number;
  recoveryMax: number;
}

export function clampUnits(n: number): number {
  if (!Number.isFinite(n)) return TOOTH_MIN;
  return Math.min(TOOTH_MAX, Math.max(TOOTH_MIN, Math.round(n)));
}

function roundTo50(n: number): number {
  return Math.round(n / 50) * 50;
}

export function computeQuote(input: QuoteInput): Quote {
  const svc = getService(input.service);
  let unitAmount: number;
  let units: number;
  if (isPerToothService(input.service)) {
    unitAmount = roundTo50(svc.from * TIER_FACTOR[input.service][input.tier]);
    units = clampUnits(input.units);
  } else if (isArchService(input.service)) {
    unitAmount = roundTo50(svc.from * ARCH_FACTOR[input.service][input.arch]);
    units = 1;
  } else {
    unitAmount = svc.from;
    units = 1;
  }
  /* Recovery comes from the procedure only, never from the tooth count. */
  return { ...input, units, unitAmount, amount: unitAmount * units, recoveryMin: svc.recoveryMin, recoveryMax: svc.recoveryMax };
}

export function recoveryText(min: number, max: number, lang: Lang): string {
  if (max === 0) return lang === "bn" ? "০ দিন" : "0 days";
  return lang === "bn" ? `${bnDigits(String(min))} থেকে ${bnDigits(String(max))} দিন` : `${min} to ${max} days`;
}

/* ---------- Dhaka open/closed telemetry (UTC+6, no DST) ---------- */

export interface DhakaStatus {
  readonly open: boolean;
  readonly label: Bi;
  readonly time: string;
}

export function getDhakaStatus(now: Date): DhakaStatus {
  const local = new Date(now.getTime() + CLINIC.utcOffsetMinutes * 60000);
  const day = local.getUTCDay();
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  const { openMinutes, closeMinutes, closedWeekday } = CLINIC.hours;
  const closedToday = day === closedWeekday;
  if (!closedToday && minutes >= openMinutes && minutes < closeMinutes) {
    return { open: true, label: bi("এখন খোলা | বন্ধ হবে", "OPEN NOW | Closes"), time: "8:30 PM" };
  }
  const closed = (time: string): DhakaStatus => ({ open: false, label: bi("বন্ধ | খুলবে", "CLOSED | Opens"), time });
  if (!closedToday && minutes < openMinutes) return closed("10:30 AM");
  const nextIsFriday = (day + 1) % 7 === closedWeekday;
  if (closedToday || nextIsFriday) return closed("Sat 10:30 AM");
  return closed("Tomorrow 10:30 AM");
}

/* ---------- Appointment slip and channel links ---------- */

export interface SlipInput {
  lang: Lang;
  service: ServiceId;
  quote: Quote | null;
  slot: SlotId | null;
}

function describeQuote(quote: Quote, lang: Lang): string {
  if (isPerToothService(quote.service)) {
    return `${toothCountText(quote.units, lang)}, ${TIER_LABEL[quote.tier][lang]}`;
  }
  if (quote.arch === "both") return lang === "bn" ? "দুই পাটি" : "Both arches";
  return lang === "bn" ? "এক পাটি (উপরের বা নিচের)" : "Single arch (upper or lower)";
}

function slipBlock(lang: Lang, input: SlipInput): string {
  const svc = getService(input.service);
  const bn = lang === "bn";
  const lines: string[] = [];
  lines.push(CLINIC.name[lang]);
  lines.push(bn ? "অ্যাপয়েন্টমেন্টের অনুরোধ" : "Appointment request");
  lines.push(`${bn ? "প্রক্রিয়া" : "Procedure"}: ${svc.name[lang]}`);
  if (input.quote && input.quote.service === input.service) {
    lines.push(`${bn ? "আনুমানিক খরচ" : "Estimate"}: ${formatBdt(input.quote.amount)} (${describeQuote(input.quote, lang)})`);
    lines.push(`${bn ? "রিকভারি" : "Recovery"}: ${recoveryText(input.quote.recoveryMin, input.quote.recoveryMax, lang)}`);
  } else {
    lines.push(`${bn ? "শুরুর রেট" : "Starting rate"}: ${COPY.from[lang]} ${formatBdt(svc.from)}`);
  }
  const slot = SLOT_OPTIONS.find((s) => s.id === input.slot);
  if (slot) lines.push(`${bn ? "পছন্দের সময়" : "Preferred window"}: ${slot.label[lang]}`);
  lines.push(`${bn ? "নোট" : "Note"}: ${COPY.rateNote[lang]}`);
  return lines.join("\n");
}

/* Bangla mode sends a bilingual slip, English mode sends English only. */
export function buildSlip(input: SlipInput): string {
  if (input.lang === "en") return slipBlock("en", input);
  return `${slipBlock("bn", input)}\n\n${slipBlock("en", input)}`;
}

export function channelUrl(channel: ChannelId, message: string): string {
  if (channel === "whatsapp") return `${CLINIC.contacts.whatsapp.url}?text=${encodeURIComponent(message)}`;
  if (channel === "messenger") return CLINIC.contacts.messenger.url;
  return CLINIC.contacts.call.url;
}
