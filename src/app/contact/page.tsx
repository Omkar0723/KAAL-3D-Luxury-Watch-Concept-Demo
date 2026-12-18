import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Private viewing",
  description: "Book a private viewing at one of our ateliers, or write to a watchmaker.",
};

const ateliers = [
  ["Jaipur", "Johari Bazaar, 14 Haldiyon Ka Rasta", "Main atelier · workshop visits"],
  ["Mumbai", "Kala Ghoda, 7 Rampart Row", "Viewing room · by appointment"],
  ["New Delhi", "Khan Market, 22 Middle Lane", "Viewing room · by appointment"],
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1500px] px-6 pb-32 pt-36 md:px-10 md:pt-48">
      <div className="grid gap-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label text-brass">Private viewing</p>
          <h1 className="display mt-6 text-[clamp(3.2rem,7vw,6.5rem)]">
            Come and
            <br />
            <em className="font-normal italic text-brass">try one on.</em>
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-bone/65">
            Photographs flatter and screens lie. Book an hour with a watchmaker,
            have a cup of chai, and see how the case sits on your wrist.
          </p>
          <ul className="mt-14 divide-y divide-white/10 border-y border-white/10">
            {ateliers.map(([city, addr, note]) => (
              <li key={city} className="py-6">
                <div className="flex items-baseline justify-between">
                  <h2 className="display text-3xl">{city}</h2>
                  <span className="label text-bone/45">{note}</span>
                </div>
                <p className="mt-2 text-bone/60">{addr}</p>
              </li>
            ))}
          </ul>
          <p className="label mt-8 text-bone/45">
            Tue – Sun · 11:00 – 19:00 · hello@kaal.watch
          </p>
        </div>
        <div className="md:col-span-6 md:col-start-7 md:pt-16">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
