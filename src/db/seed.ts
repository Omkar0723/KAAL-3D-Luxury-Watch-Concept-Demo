import { count } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { STATIC_PRODUCTS } from "@/lib/static-products";

const seedProducts: (typeof products.$inferInsert)[] = STATIC_PRODUCTS.map(
  ({ id: _id, createdAt: _createdAt, ...rest }) => rest
);

let seeding: Promise<void> | null = null;

export function ensureSeeded() {
  if (!db) return Promise.resolve();
  if (!seeding) {
    seeding = (async () => {
      if (!db) return;
      const [row] = await db.select({ n: count() }).from(products);
      if (!row || row.n === 0) {
        await db.insert(products).values(seedProducts).onConflictDoNothing();
      }
    })().catch((err) => {
      seeding = null;
      throw err;
    });
  }
  return seeding;
}
