import { db } from "@/db";
import { messages } from "@/db/schema";
import { emailRe, str } from "@/lib/db-helpers";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ error: "Invalid request" }, { status: 400 });

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const topic = str(body.topic, 60) || "General";
  const preferredDate = str(body.preferredDate, 40) || null;
  const message = str(body.message, 3000);

  if (!name) return Response.json({ error: "Please tell us your name." }, { status: 400 });
  if (!emailRe.test(email))
    return Response.json({ error: "That email doesn't look right." }, { status: 400 });
  if (message.length < 5)
    return Response.json({ error: "Write us a line or two." }, { status: 400 });

  if (db) {
    await db.insert(messages).values({ name, email, topic, preferredDate, message });
  }
  return Response.json({
    ok: true,
    demo: !db,
    message: `Thank you, ${name.split(" ")[0]}. A watchmaker will write back within one working day.`,
  });
}
