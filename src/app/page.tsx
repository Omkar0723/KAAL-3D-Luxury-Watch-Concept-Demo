import Link from "next/link";
import HomeExperience from "@/components/home/HomeExperience";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

const marquee = [
  "Hand-finished in Jaipur",
  "Sapphire crystal",
  "Automatic · 80 hours",
  "One watchmaker, one watch",
  "Five-year service promise",
  "Numbered, signed, boxed",
];

export default async function Home() {
  const products = (await getProducts()).filter((p) => p.featured);

  return (
    <>
      <HomeExperience />

      <div data-stage="end" className="relative z-10 bg-ink">
        {/* marquee */}
        <div className="overflow-hidden border-y border-white/10 py-5">
          <div className="marquee flex w-max gap-12 whitespace-nowrap">
            {[...marquee, ...marquee].map((m, i) => (
              <span key={i} className="label flex items-center gap-12 text-bone/60">
                {m}
                <span className="text-brass">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* featured collection */}
        <section className="mx-auto max-w-[1500px] px-6 py-28 md:px-10 md:py-40">
          <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="label text-brass">The Collection</p>
              <h2 className="display mt-5 text-[clamp(2.6rem,6vw,5.5rem)]">
                Four ways to
                <br />
                wear the hour.
              </h2>
            </div>
            <Link href="/collection" className="btn btn-ghost self-start md:self-auto">
              All six references
            </Link>
          </Reveal>
          <div className="mt-16 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08} y={50}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* atelier teaser: bone section for contrast */}
        <section className="bg-bone text-ink">
          <div className="mx-auto grid max-w-[1500px] gap-16 px-6 py-28 md:grid-cols-12 md:px-10 md:py-40">
            <Reveal className="md:col-span-6">
              <p className="label text-ink/60">The Atelier</p>
              <h2 className="display mt-5 text-[clamp(2.6rem,6vw,5.5rem)]">
                You can see
                <br />
                every part.
              </h2>
              <p className="mt-8 max-w-md text-lg leading-relaxed text-ink/70">
                We took a Kaal apart on screen, piece by piece, so you can scroll
                through the crystal, the bezel, the hands, the dial and the
                calibre that keeps them honest.
              </p>
              <Link
                href="/atelier"
                className="btn mt-10 !border-ink !bg-ink !text-bone hover:!border-brass hover:!bg-brass hover:!text-ink"
              >
                Take it apart
              </Link>
            </Reveal>
            <div className="grid grid-cols-2 gap-px bg-ink/15 md:col-span-5 md:col-start-8">
              {[
                ["237", "parts per movement"],
                ["41", "hours of assembly"],
                ["88", "pieces in the smallest edition"],
                ["1", "watchmaker per watch"],
              ].map(([n, l], i) => (
                <Reveal key={l} delay={i * 0.08} className="bg-bone p-6 md:p-8">
                  <p className="display text-6xl md:text-7xl">{n}</p>
                  <p className="label mt-4 text-ink/60">{l}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* promises */}
        <section className="mx-auto max-w-[1500px] px-6 py-28 md:px-10 md:py-36">
          <div className="grid gap-12 md:grid-cols-3">
            {[
              [
                "Thirty days, no questions",
                "Wear it to a wedding, a meeting and a monsoon. If it isn't yours, we collect it and refund it in full.",
              ],
              [
                "Serviced for five years",
                "Every Kaal returns to the atelier once a year for a free clean, regulate and re-oil. Same watchmaker, every time.",
              ],
              [
                "Insured to your door",
                "Delivered by hand-signed courier in a walnut box, with the certificate and the watchmaker's note.",
              ],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.1} className="border-t border-white/15 pt-6">
                <span className="label text-brass">0{i + 1}</span>
                <h3 className="display mt-4 text-3xl">{t}</h3>
                <p className="mt-4 leading-relaxed text-bone/60">{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* quote */}
        <section className="border-t border-white/10 bg-ink-2">
          <Reveal className="mx-auto max-w-4xl px-6 py-28 text-center md:py-40">
            <p className="display text-[clamp(1.8rem,3.8vw,3.4rem)] leading-[1.15]">
              “I stopped checking my phone for the time. Then I stopped checking
              for the time at all, and just looked at the watch.”
            </p>
            <p className="label mt-10 text-brass">
              Rohan M., owner of Meridian no. 112
            </p>
          </Reveal>
        </section>
      </div>
    </>
  );
}
