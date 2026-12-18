import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  collection: text("collection").notNull(),
  tagline: text("tagline").notNull(),
  description: text("description").notNull(),
  priceInr: integer("price_inr").notNull(),
  caseMm: integer("case_mm").notNull(),
  thicknessMm: text("thickness_mm").notNull(),
  material: text("material").notNull(),
  movement: text("movement").notNull(),
  waterM: integer("water_m").notNull(),
  powerReserve: integer("power_reserve").notNull(),
  edition: text("edition"),
  caseColor: text("case_color").notNull(),
  dialColor: text("dial_color").notNull(),
  accentColor: text("accent_color").notNull(),
  strapColor: text("strap_color").notNull(),
  handColor: text("hand_color").notNull(),
  stock: integer("stock").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type OrderItem = {
  slug: string;
  name: string;
  strap: string;
  qty: number;
  price: number;
};

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  ref: text("ref").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  pincode: text("pincode").notNull(),
  items: jsonb("items").$type<OrderItem[]>().notNull(),
  total: integer("total").notNull(),
  status: text("status").notNull().default("received"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  preferredDate: text("preferred_date"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
