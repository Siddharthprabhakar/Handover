"use client";

import { useEffect, useRef, useState } from "react";
import type { QuoteCheck as Result } from "@/lib/quote-demo";

type View = "kept" | "plain";

/** The public Quote check: a stored sample, no model call. Result comes from the real verifier on the server. */
export function QuoteCheck({ data }: { data: Result }) {
  const { transcript, themes, proposed, verified } = data;
  const all = themes.flatMap((t) => t.quotes);
  const [view, setView] = useState<View>("kept");
  const [picked, setPicked] = useState(all.find((q) => q.verified)?.id ?? "");
  const [said, setSaid] = useState(""); // one polite live region; empty until the visitor does something
  const userMoved = useRef(false);
  const mark = useRef<HTMLElement>(null);
  const sel = all.find((q) => q.id === picked && q.verified);

  useEffect(() => { if (userMoved.current) mark.current?.scrollIntoView({ block: "nearest" }); }, [picked]);

  const choose = (v: View) => {
    setView(v);
    setSaid(v === "kept" ? `Showing what Handover keeps: ${verified} of ${proposed} quotes verified, 1 rejected.` : `Showing what a plain model says: ${proposed} quotes, none checked.`);
  };
  const pick = (id: string, text: string) => { userMoved.current = true; setPicked(id); setSaid(`Highlighted in the transcript: ${text}`); };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section aria-labelledby="qc-transcript" className="rounded-3xl bg-surface p-5">
        <h3 id="qc-transcript" className="font-heading text-lg font-bold">Interview transcript</h3>
        <p className="mt-0.5 text-sm text-muted">A made-up interview about finding a library entrance.</p>
        <div className="mt-3 flex flex-col gap-2.5 text-[15px] leading-relaxed">
          {transcript.map((t, i) => {
            const s = sel?.span?.turn === i ? sel.span : null;
            return (
              <p key={i}><span className="font-semibold">{t.who}:</span>{" "}
                {s ? (<>{t.text.slice(0, s.start)}<mark ref={mark} className="rounded bg-[#ffe27a] px-0.5 text-ink underline decoration-2 underline-offset-2">{t.text.slice(s.start, s.end)}</mark>{t.text.slice(s.end)}</>) : t.text}
              </p>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="qc-themes" className="rounded-3xl bg-surface p-5">
        <h3 id="qc-themes" className="font-heading text-lg font-bold">Themes and quotes</h3>
        <fieldset className="mt-2">
          <legend className="sr-only">What to show</legend>
          <div className="inline-flex rounded-full bg-bg p-1 text-sm font-semibold">
            {([["kept", "What Handover keeps"], ["plain", "What a plain model says"]] as const).map(([v, label]) => (
              <label key={v} className={`cursor-pointer rounded-full px-3.5 py-1.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-crimson ${view === v ? "bg-crimson text-white" : "text-ink"}`}>
                <input type="radio" name="qc-view" value={v} checked={view === v} onChange={() => choose(v)} className="sr-only" />{label}
              </label>
            ))}
          </div>
        </fieldset>

        <p className="mt-3 text-sm font-semibold">
          {view === "kept" ? <span className="rounded-full bg-[#e2f3ea] px-3 py-1 text-[#1d6b47]">{verified} of {proposed} quotes verified</span> : <span className="rounded-full bg-bg px-3 py-1 text-ink">{proposed} quotes, none checked</span>}
        </p>

        <ul className="mt-3 flex flex-col gap-4">
          {themes.map((t) => (
            <li key={t.title}>
              <h4 className="font-semibold">{t.title}</h4>
              <p className="text-sm text-muted">{t.description}</p>
              <ul className="mt-1.5 flex flex-col gap-1.5">
                {t.quotes.map((q) => view === "plain" ? (
                  <li key={q.id} className="rounded-xl bg-bg px-3 py-2 text-sm">“{q.text}”</li>
                ) : q.verified ? (
                  <li key={q.id}>
                    <button type="button" aria-pressed={picked === q.id} onClick={() => pick(q.id, q.text)} className={`w-full rounded-xl px-3 py-2 text-left text-sm ${picked === q.id ? "bg-[#e2f3ea] ring-2 ring-[#1d6b47]" : "bg-bg"}`}>
                      <span className="font-semibold text-[#1d6b47]">✓ Verified</span> <span aria-hidden="true">·</span> “{q.text}”
                    </button>
                  </li>
                ) : (
                  <li key={q.id} className="rounded-xl bg-crimson-soft px-3 py-2 text-sm">
                    <span className="font-bold text-crimson">✕ REJECTED</span> <span aria-hidden="true">·</span> <s>“{q.text}”</s>
                    <span className="block text-crimson">Not in the transcript, dropped.</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">Stored sample, no live model call. The false quote was written by hand to show the check; a real model can make one up too.</p>
      </section>
      <p role="status" aria-live="polite" className="sr-only">{said}</p>
    </div>
  );
}
