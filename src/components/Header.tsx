"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

const links = [
  { href: "/collection", label: "Collection" },
  { href: "/atelier", label: "Atelier" },
  { href: "/contact", label: "Private viewing" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" stroke="currentColor">
        <circle cx="16" cy="16" r="14.5" strokeWidth="1.2" />
        <circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none" />
        <path d="M16 16V6.5" strokeWidth="1.4" />
        <path d="M16 16l6 3.6" strokeWidth="1.4" />
      </svg>
      <span className="display text-[1.7rem] tracking-[0.18em]">KAAL</span>
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-5 md:px-10">
          <Link href="/" aria-label="KAAL home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-10 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`label relative py-1 transition-opacity hover:opacity-100 ${
                  pathname.startsWith(l.href) ? "opacity-100" : "opacity-70"
                }`}
              >
                {l.label}
                {pathname.startsWith(l.href) && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-current" />
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/cart" className="label flex items-center gap-2">
              Bag
              <span className="grid h-5 min-w-5 place-items-center border border-current px-1 text-[0.62rem]">
                {count}
              </span>
            </Link>
            <button
              className="label md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
            >
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col justify-center gap-6 bg-ink px-8 md:hidden">
          {[{ href: "/", label: "Home" }, ...links].map((l) => (
            <Link key={l.href} href={l.href} className="display text-5xl">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
