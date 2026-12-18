"use client";

import { useState } from "react";

const topics = ["Private viewing", "Service & repair", "Order enquiry", "Press", "Something else"];

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      setMsg(json.message);
      setState("done");
      form.reset();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="border border-brass/40 p-10">
        <p className="label text-brass">Message received</p>
        <p className="display mt-6 text-3xl md:text-4xl">{msg}</p>
        <button onClick={() => setState("idle")} className="label mt-8 border-b border-bone/40 pb-1">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="grid gap-8 md:grid-cols-2">
        <label className="block">
          <span className="label text-bone/50">Name</span>
          <input name="name" required className="field" placeholder="Your full name" />
        </label>
        <label className="block">
          <span className="label text-bone/50">Email</span>
          <input name="email" type="email" required className="field" placeholder="you@email.com" />
        </label>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <label className="block">
          <span className="label text-bone/50">I&apos;d like to</span>
          <select name="topic" className="field" defaultValue={topics[0]}>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label text-bone/50">Preferred date</span>
          <input name="preferredDate" type="date" className="field [color-scheme:dark]" />
        </label>
      </div>
      <label className="block">
        <span className="label text-bone/50">Message</span>
        <textarea
          name="message"
          required
          rows={4}
          className="field resize-none"
          placeholder="Which reference are you curious about?"
        />
      </label>
      <div className="flex flex-wrap items-center gap-6">
        <button className="btn" disabled={state === "loading"}>
          {state === "loading" ? "Sending…" : "Send message"}
        </button>
        {state === "error" && <p className="label text-ember">{msg}</p>}
      </div>
    </form>
  );
}
