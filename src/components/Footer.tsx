import Link from "next/link";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/10 bg-ink-2">
      <div className="mx-auto grid max-w-[1500px] gap-16 px-6 pb-10 pt-24 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="label text-brass">The Dispatch</p>
          <h3 className="display mt-5 text-4xl md:text-5xl">
            One letter, whenever
            <br />a watch is finished.
          </h3>
          <div className="mt-10">
            <NewsletterForm />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 md:col-span-6 md:col-start-7">
          <div>
            <p className="label mb-5 text-bone/50">Explore</p>
            <ul className="space-y-3 text-lg">
              <li><Link className="hover:text-brass" href="/collection">Collection</Link></li>
              <li><Link className="hover:text-brass" href="/atelier">The Atelier</Link></li>
              <li><Link className="hover:text-brass" href="/contact">Private viewing</Link></li>
              <li><Link className="hover:text-brass" href="/cart">Your bag</Link></li>
            </ul>
          </div>
          <div>
            <p className="label mb-5 text-bone/50">Ateliers</p>
            <ul className="space-y-3 text-lg text-bone/80">
              <li>Jaipur · Johari Bazaar</li>
              <li>Mumbai · Kala Ghoda</li>
              <li>New Delhi · Khan Market</li>
              <li className="label pt-3 text-bone/50">Tue – Sun, 11 – 7</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="display outline-text pointer-events-none select-none whitespace-nowrap text-center text-[34vw] leading-[0.8] md:text-[22vw]">
        KAAL
      </div>
      <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-3 px-6 py-6 text-bone/45 md:flex-row md:px-10">
        <p className="label">© {new Date().getFullYear()} KAAL Horology Pvt. Ltd.</p>
        <p className="label">Every watch carries a 5-year service promise</p>
      </div>
    </footer>
  );
}
