"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartProvider";
import WatchFace from "./WatchFace";
import { inr } from "@/lib/format";

export default function CartView() {
  const { lines, subtotal, ready, setQty, remove, clear } = useCart();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  if (!ready) return <div className="min-h-[40vh]" />;

  if (lines.length === 0) {
    return (
      <div className="border border-white/10 px-8 py-24 text-center">
        <p className="display text-4xl md:text-5xl">Your bag is empty.</p>
        <p className="mt-4 text-bone/55">Nothing here yet, and the day is still young.</p>
        <Link href="/collection" className="btn mt-10">
          Browse the collection
        </Link>
      </div>
    );
  }

  async function checkout(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          items: lines.map((l) => ({ slug: l.slug, strap: l.strap, qty: l.qty })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      clear();
      router.push(`/order/${json.ref}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setState("error");
    }
  }

  return (
    <div className="grid gap-16 lg:grid-cols-12">
      <ul className="divide-y divide-white/10 border-y border-white/10 lg:col-span-7">
        {lines.map((l) => (
          <li key={l.key} className="flex gap-6 py-8">
            <div
              className="grid h-40 w-32 shrink-0 place-items-center overflow-hidden"
              style={{ background: `radial-gradient(circle at 50% 45%, ${l.colors.dialColor}66, #14120f 80%)` }}
            >
              <WatchFace uid={`cart-${l.key}`} {...l.colors} className="h-[92%] w-auto" />
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <div className="flex justify-between gap-4">
                <div>
                  <p className="label text-bone/45">{l.collection}</p>
                  <Link href={`/collection/${l.slug}`} className="display text-3xl hover:text-brass">
                    {l.name}
                  </Link>
                  <p className="mt-1 text-sm text-bone/55">Strap: {l.strap}</p>
                </div>
                <p className="label">{inr(l.price * l.qty)}</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center border border-white/20">
                  <button className="h-10 w-10 hover:bg-white/10" onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease">
                    −
                  </button>
                  <span className="label w-8 text-center">{l.qty}</span>
                  <button className="h-10 w-10 hover:bg-white/10" onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase">
                    +
                  </button>
                </div>
                <button onClick={() => remove(l.key)} className="label text-bone/45 underline-offset-4 hover:text-ember hover:underline">
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={checkout} className="lg:col-span-5">
        <h2 className="display text-4xl">Delivery</h2>
        <div className="mt-6 space-y-5">
          <input name="name" required placeholder="Full name" className="field" autoComplete="name" />
          <div className="grid gap-5 sm:grid-cols-2">
            <input name="email" type="email" required placeholder="Email" className="field" autoComplete="email" />
            <input name="phone" type="tel" required placeholder="Phone" className="field" autoComplete="tel" />
          </div>
          <input name="address" required placeholder="Address" className="field" autoComplete="street-address" />
          <div className="grid gap-5 sm:grid-cols-2">
            <input name="city" required placeholder="City" className="field" autoComplete="address-level2" />
            <input name="pincode" required inputMode="numeric" maxLength={6} placeholder="Pincode" className="field" autoComplete="postal-code" />
          </div>
        </div>

        <dl className="mt-10 space-y-3 border-t border-white/15 pt-6">
          <div className="flex justify-between">
            <dt className="text-bone/60">Subtotal</dt>
            <dd>{inr(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-bone/60">Insured delivery</dt>
            <dd className="text-brass">Complimentary</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-white/15 pt-5">
            <dt className="label">Total</dt>
            <dd className="display text-4xl">{inr(subtotal)}</dd>
          </div>
        </dl>

        <button className="btn mt-8 w-full !py-5" disabled={state === "loading"}>
          {state === "loading" ? "Placing order…" : "Reserve my watch"}
        </button>
        {state === "error" && <p className="label mt-4 text-ember">{error}</p>}
        <p className="label mt-5 text-bone/40">
          Payment is taken by bank transfer after our watchmaker confirms your order.
        </p>
      </form>
    </div>
  );
}
