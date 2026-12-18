import { db } from "@/db";
import { subscribers } from "@/db/schema";
import { emailRe, str } from "@/lib/db-helpers";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = str(body?.email, 200).toLowerCase();
  if (!emailRe.test(email))
    return Response.json({ error: "That email doesn't look right." }, { status: 400 });

  if (!db) {
    return Response.json({
      ok: true,
      demo: true,
      message: "You're on the list. (Demo mode — no database connected.)",
    });
  }

  const inserted = await db
    .insert(subscribers)
    .values({ email })
    .onConflictDoNothing()
    .returning({ id: subscribers.id });

  return Response.json({
    ok: true,
    message: inserted.length
      ? "You're on the list. First letter soon."
      : "You're already on the list.",
  });
}
