"use client";

import dynamic from "next/dynamic";
import { Hero } from "@/components/hero/Hero";
import { useStudio } from "@/components/studio/StudioProvider";
import { ZeroClsSkeletonCard } from "@/components/ui/Primitives";
import { DentalTreatmentCalculator } from "@/components/widgets/DentalTreatmentCalculator";
import { CLINIC, bi } from "@/lib/clinic";

/* The inspector is a below-the-fold SVG widget, so it loads lazily behind a locked-aspect skeleton. */
const EnamelCrownInspector = dynamic(
  () => import("@/components/widgets/EnamelCrownInspector").then((m) => m.EnamelCrownInspector),
  { ssr: false, loading: () => <ZeroClsSkeletonCard aspect="10 / 13" label="Loading inspector" /> },
);

const L = {
  heading: bi("বুকিংয়ের আগে খরচ আর চিকিৎসার ধাপ দেখে নিন", "See the cost and the clinical steps before you book"),
  sample: bi(
    "এটি একটি নমুনা শোকেস। সব রেট ও চিত্র বোঝানোর জন্য।",
    "This is a sample showcase. All rates and drawings are illustrative.",
  ),
  hours: bi("সময়", "Hours"),
};

export default function Page() {
  const { t, showEstimator, showInspector } = useStudio();
  const both = showEstimator && showInspector;
  return (
    <main className="min-h-screen overflow-x-clip pb-32 md:pb-12">
      <Hero />
      {showEstimator || showInspector ? (
        <section id="estimator" aria-labelledby="estimator-title" className="scroll-mt-4 bg-recessed/60 py-10 md:py-14">
          <div className="mx-auto max-w-6xl px-4 md:px-8">
            <h2 id="estimator-title" className="apex-display mb-6 max-w-2xl font-display text-2xl font-semibold text-ink md:text-3xl">
              {t(L.heading)}
            </h2>
            <div className={both ? "grid items-start gap-6 lg:grid-cols-2" : "mx-auto max-w-2xl"}>
              {showEstimator ? <DentalTreatmentCalculator /> : null}
              {showInspector ? <EnamelCrownInspector /> : null}
            </div>
          </div>
        </section>
      ) : null}
      <footer className="mx-auto max-w-6xl px-4 py-8 text-[0.8125rem] leading-[1.7] text-ink-soft md:px-8">
        <p className="font-semibold text-ink">{t(CLINIC.name)}</p>
        <p>{t(CLINIC.tagline)}</p>
        <p>
          {t(L.hours)}: {t(CLINIC.hours.label)}
        </p>
        <p className="apex-num">{CLINIC.contacts.whatsapp.display}</p>
        <p className="mt-2">{t(L.sample)}</p>
      </footer>
    </main>
  );
}
