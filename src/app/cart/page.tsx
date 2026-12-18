import type { Metadata } from "next";
import CartView from "@/components/CartView";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-[1500px] px-6 pb-32 pt-36 md:px-10 md:pt-44">
      <p className="label text-brass">Your bag</p>
      <h1 className="display mb-16 mt-5 text-[clamp(3rem,7vw,6.5rem)]">Almost yours.</h1>
      <CartView />
    </div>
  );
}
