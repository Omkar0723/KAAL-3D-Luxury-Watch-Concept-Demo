import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { STATIC_PRODUCTS } from "@/lib/static-products";

export type Product = typeof products.$inferSelect;

export async function getProducts(): Promise<Product[]> {
  if (!db) return STATIC_PRODUCTS;
  try {
    await ensureSeeded();
    return await db.select().from(products).orderBy(asc(products.id));
  } catch {
    return STATIC_PRODUCTS;
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!db) return STATIC_PRODUCTS.find((p) => p.slug === slug) ?? null;
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  } catch {
    return STATIC_PRODUCTS.find((p) => p.slug === slug) ?? null;
  }
}
