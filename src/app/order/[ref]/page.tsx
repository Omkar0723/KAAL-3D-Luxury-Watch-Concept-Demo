import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { inr } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order received" };

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;

  if (!db) {
    return (
      <div className="mx-auto max-w-3xl px-6 pb-32 pt-40 md:pt-48">
        <p className="label text-brass">Demo Order · {ref}</p>
        <h1 className="display mt-6 text-[clamp(3rem,7vw,6rem)]">Thank you.</h1>
        <p className="mt-6 text-lg leading-relaxed text-bone/65">
          This site is running in demo mode without a connected database, so no real order was stored.
        </p>
        <Link href="/collection" className="btn btn-ghost mt-12">
          Continue browsing
        </Link>
      </div>
    );
  }

  const [order] = await db.select().from(orders).where(eq(orders.ref, ref)).limit(1);
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 pb-32 pt-40 md:pt-48">
      <p className="label text-brass">Order received · {order.ref}</p>
      <h1 className="display mt-6 text-[clamp(3rem,7vw,6rem)]">
        Thank you, {order.name.split(" ")[0]}.
      </h1>
      <p className="mt-6 text-lg leading-relaxed text-bone/65">
        Your watch is now reserved. A watchmaker will email{" "}
        <span className="text-bone">{order.email}</span> within one working day to confirm
        the build slot and share bank-transfer details.
      </p>

      <ul className="mt-14 divide-y divide-white/10 border-y border-white/10">
        {order.items.map((i) => (
          <li key={i.slug + i.strap} className="flex items-baseline justify-between py-5">
            <div>
              <p className="display text-2xl">{i.name}</p>
              <p className="label mt-1 text-bone/45">
                {i.strap} strap · Qty {i.qty}
              </p>
            </div>
            <p className="label">{inr(i.price * i.qty)}</p>
          </li>
        ))}
        <li className="flex items-baseline justify-between py-5">
          <p className="label">Total</p>
          <p className="display text-4xl">{inr(order.total)}</p>
        </li>
      </ul>

      <p className="label mt-10 text-bone/45">
        Delivering to {order.address}, {order.city} {order.pincode}
      </p>
      <Link href="/collection" className="btn btn-ghost mt-12">
        Continue browsing
      </Link>
    </div>
  );
}
