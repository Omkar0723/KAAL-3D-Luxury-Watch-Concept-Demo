import Link from "next/link";
import WatchFace from "./WatchFace";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/products";

export default function ProductCard({
  product: p,
  index,
}: {
  product: Product;
  index?: number;
}) {
  return (
    <Link
      href={`/collection/${p.slug}`}
      className="group relative block overflow-hidden bg-ink-2"
    >
      <div
        className="relative flex aspect-[4/5] items-center justify-center overflow-hidden"
        style={{
          background: `radial-gradient(70% 60% at 50% 45%, ${p.dialColor}55, transparent 75%), linear-gradient(#171512, #100f0d)`,
        }}
      >
        <div className="label absolute left-5 top-5 z-10 flex gap-3 text-bone/60">
          {typeof index === "number" && <span>{String(index + 1).padStart(2, "0")}</span>}
          <span>{p.collection}</span>
        </div>
        {p.edition && (
          <div className="label absolute right-5 top-5 z-10 border border-brass/60 px-2 py-1 text-[0.58rem] text-brass">
            {p.edition}
          </div>
        )}
        <WatchFace
          uid={`card-${p.slug}`}
          caseColor={p.caseColor}
          dialColor={p.dialColor}
          accentColor={p.accentColor}
          strapColor={p.strapColor}
          handColor={p.handColor}
          className="h-[88%] w-auto transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.07] group-hover:-rotate-2"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-2 to-transparent" />
      </div>
      <div className="flex items-end justify-between gap-4 border-t border-white/10 p-5">
        <div>
          <h3 className="display text-3xl">{p.name}</h3>
          <p className="mt-1 text-sm text-bone/55">{p.tagline}</p>
        </div>
        <div className="text-right">
          <p className="label text-bone">{inr(p.priceInr)}</p>
          <p className="label mt-2 translate-x-2 text-brass opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100">
            View →
          </p>
        </div>
      </div>
    </Link>
  );
}
