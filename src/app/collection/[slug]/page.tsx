import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductExperience from "@/components/product/ProductExperience";
import { getProduct, getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return p
    ? { title: p.name, description: `${p.name}: ${p.tagline}` }
    : { title: "Not found" };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const others = (await getProducts()).filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <>
      <ProductExperience product={product} />
      <section className="relative z-10 border-t border-white/10 bg-ink-2">
        <div className="mx-auto max-w-[1500px] px-6 py-24 md:px-10 md:py-32">
          <div className="flex items-end justify-between">
            <h2 className="display text-4xl md:text-6xl">Also from the atelier</h2>
            <Link href="/collection" className="label hidden text-brass md:block">
              All references →
            </Link>
          </div>
          <div className="mt-12 grid gap-px bg-white/10 md:grid-cols-3">
            {others.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
