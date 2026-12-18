import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, type OrderItem } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { emailRe, str } from "@/lib/db-helpers";
import { STATIC_PRODUCTS } from "@/lib/static-products";

function makeRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let r = "";
  for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return `KL-${r}`;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const phone = str(body.phone, 20);
  const address = str(body.address, 400);
  const city = str(body.city, 80);
  const pincode = str(body.pincode, 10);

  if (!name || !address || !city)
    return Response.json({ error: "Please complete your delivery details." }, { status: 400 });
  if (!emailRe.test(email))
    return Response.json({ error: "That email doesn't look right." }, { status: 400 });
  if (phone.replace(/\D/g, "").length < 10)
    return Response.json({ error: "Enter a valid phone number." }, { status: 400 });
  if (!/^\d{6}$/.test(pincode))
    return Response.json({ error: "Pincode should be 6 digits." }, { status: 400 });

  const raw = Array.isArray(body.items) ? body.items : [];
  if (!raw.length) return Response.json({ error: "Your bag is empty." }, { status: 400 });

  const slugs = [...new Set(raw.map((i: { slug?: unknown }) => str(i.slug, 60)))] as string[];
  let rows = STATIC_PRODUCTS.filter((p) => slugs.includes(p.slug));
  if (db) {
    await ensureSeeded();
    rows = await db.select().from(products).where(inArray(products.slug, slugs));
  }
  const bySlug = new Map(rows.map((p) => [p.slug, p]));

  const items: OrderItem[] = [];
  for (const i of raw) {
    const p = bySlug.get(str(i.slug, 60));
    const qty = Math.max(1, Math.min(5, Number(i.qty) || 1));
    if (!p) return Response.json({ error: "A watch in your bag is no longer available." }, { status: 400 });
    if (p.stock < qty)
      return Response.json({ error: `${p.name} has only ${p.stock} left.` }, { status: 400 });
    items.push({
      slug: p.slug,
      name: p.name,
      strap: str(i.strap, 40) || "Signature",
      qty,
      price: p.priceInr,
    });
  }
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);

  let ref = makeRef();
  if (db) {
    for (let tries = 0; tries < 5; tries++) {
      try {
        await db.insert(orders).values({ ref, name, email, phone, address, city, pincode, items, total });
        break;
      } catch (e) {
        if (tries === 4) throw e;
        ref = makeRef();
      }
    }
  }

  return Response.json({ ok: true, ref, demo: !db });
}
