import type { Metadata } from "next";
import Link from "next/link";
import AtelierExperience from "@/components/atelier/AtelierExperience";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "The Atelier",
  description: "Take a Kaal apart in 3D: crystal, bezel, hands, dial, case, movement and caseback.",
};

const steps = [
  ["Drawing", "Every case begins as a pencil sketch on graph paper. We draw at 10:1 and never on a screen."],
  ["Machining", "Bar steel becomes a case in forty-one steps. Tolerances are measured in microns, finishes in feel."],
  ["Assembly", "One watchmaker builds the whole movement, then regulates it in six positions over a fortnight."],
  ["Timing", "Each watch runs on a wrist for seven days before it is allowed to leave the bench."],
];

export default function AtelierPage() {
  return (
    <>
      <section className="mx-auto max-w-[1500px] px-6 pb-20 pt-40 md:px-10 md:pb-28 md:pt-52">
        <p className="label text-brass">The Atelier · Johari Bazaar, Jaipur</p>
        <h1 className="display mt-6 text-[clamp(3.6rem,10vw,10rem)]">
          Seven parts.
          <br />
          <em className="font-normal italic text-brass">All visible.</em>
        </h1>
        <p className="mt-10 max-w-xl text-lg leading-relaxed text-bone/65">
          Most brands photograph their watches. We built ours from scratch in
          three dimensions, down to the jewels and the rotor, so you can see
          what you&apos;re paying for. Scroll to take one apart.
        </p>
      </section>

      <AtelierExperience />

      <section className="relative z-10 bg-bone text-ink">
        <div className="mx-auto max-w-[1500px] px-6 py-28 md:px-10 md:py-40">
          <Reveal>
            <p className="label text-ink/55">How a Kaal is made</p>
            <h2 className="display mt-5 max-w-3xl text-[clamp(2.6rem,6vw,5.5rem)]">
              Four stages. Each one has a name and a signature.
            </h2>
          </Reveal>
          <div className="mt-20 grid gap-px bg-ink/15 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08} className="bg-bone p-6 md:p-8">
                <p className="label text-ink/45">0{i + 1}</p>
                <h3 className="display mt-10 text-4xl">{t}</h3>
                <p className="mt-4 leading-relaxed text-ink/65">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-ink">
        <Reveal className="mx-auto max-w-4xl px-6 py-28 text-center md:py-40">
          <h2 className="display text-[clamp(2.6rem,6vw,5.5rem)]">
            See it on the wrist,
            <br />
            not on the screen.
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn">
              Book a private viewing
            </Link>
            <Link href="/collection" className="btn btn-ghost">
              Browse the collection
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
