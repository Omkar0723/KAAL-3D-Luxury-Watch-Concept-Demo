export function inr(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

/** Lighten (amt > 0) or darken (amt < 0) a #rrggbb colour. */
export function shade(hex: string, amt: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, "$1$1") : h, 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const t = amt >= 0 ? 255 : 0;
    const v = Math.round(c + (t - c) * Math.abs(amt));
    return Math.max(0, Math.min(255, v));
  });
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
