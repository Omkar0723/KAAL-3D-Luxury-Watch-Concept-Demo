"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setMsg(data.message);
      setState("done");
      setEmail("");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong");
      setState("error");
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex items-end gap-4">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="field"
          aria-label="Email address"
        />
        <button className="btn shrink-0" disabled={state === "loading"}>
          {state === "loading" ? "…" : "Join"}
        </button>
      </div>
      <p
        className={`label mt-3 min-h-4 ${state === "error" ? "text-ember" : "text-brass"}`}
        role="status"
      >
        {state === "done" || state === "error" ? msg : ""}
      </p>
    </form>
  );
}
