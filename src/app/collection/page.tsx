import type { Metadata } from "next";
import CollectionGrid from "@/components/CollectionGrid";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Collection",
  description: "Six references. Dress, Sport and Heritage. Each made by one watchmaker.",
};

export default async function CollectionPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto max-w-[1500px] px-6 pb-32 pt-36 md:px-10 md:pt-44">
      <div className="grid gap-8 pb-16 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="label text-brass">The Collection · {products.length} references</p>
          <h1 className="display mt-6 text-[clamp(3.4rem,9vw,8.5rem)]">
            Choose the one
            <br />
            <em className="font-normal italic text-brass">you&apos;ll keep.</em>
          </h1>
        </div>
        <p className="max-w-sm text-lg leading-relaxed text-bone/60 md:col-span-3 md:col-start-10">
          Every reference is built to order in batches of twenty or fewer.
          Open any one to turn it around in 3D.
        </p>
      </div>
      <CollectionGrid products={products} />
    </div>
  );
}
