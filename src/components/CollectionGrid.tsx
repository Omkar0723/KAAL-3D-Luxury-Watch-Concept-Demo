"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import type { Product } from "@/lib/products";

const filters = ["All", "Dress", "Sport", "Heritage"] as const;
const sorts = [
  { id: "ref", label: "Reference" },
  { id: "low", label: "Price ↑" },
  { id: "high", label: "Price ↓" },
] as const;

export default function CollectionGrid({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("ref");

  const list = useMemo(() => {
    const l = products.filter((p) => filter === "All" || p.collection === filter);
    if (sort === "low") return [...l].sort((a, b) => a.priceInr - b.priceInr);
    if (sort === "high") return [...l].sort((a, b) => b.priceInr - a.priceInr);
    return l;
  }, [products, filter, sort]);

  return (
    <>
      <div className="sticky top-[68px] z-30 -mx-6 flex flex-col gap-4 border-y border-white/10 bg-ink/85 px-6 py-4 backdrop-blur-md md:-mx-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`label border px-4 py-2 transition-colors ${
                filter === f
                  ? "border-bone bg-bone text-ink"
                  : "border-white/20 text-bone/70 hover:border-white/60"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <span className="label text-bone/40">Sort</span>
          {sorts.map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              className={`label transition-colors ${
                sort === s.id ? "text-brass" : "text-bone/50 hover:text-bone"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div layout className="mt-10 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard product={p} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
