import { groundedThemes, type Analysis } from "./analysis";

// Static fixtures for the public "Quote check" panel. Nothing here calls a model: the proposal is stored text,
// and the keep-or-drop decision comes from the same groundedThemes() that checks real interviews.

export const SAMPLE_TURNS = [
  { who: "Interviewer", text: "Tell me about the first time you came to the library building." },
  { who: "Participant", text: "I walked around the whole outside twice because the entrance faces the parking lot, not the quad." },
  { who: "Interviewer", text: "What did you do next?" },
  { who: "Participant", text: "I asked a stranger. Honestly I felt silly, everyone else seemed to know where to go." },
  { who: "Interviewer", text: "Did you try the map?" },
  { who: "Participant", text: "The paper map is out of date, it still shows the old cafe. I stopped trusting signs after that." },
  { who: "Interviewer", text: "What would have helped?" },
  { who: "Participant", text: "A person at the door in the first week would have helped. Or one clear sign on the quad side that says the entrance is around the back." },
  { who: "Interviewer", text: "How did the building feel once you were inside?" },
  { who: "Participant", text: "Quiet, which I liked. But I could not tell which floor was for group work, so I kept apologizing to people studying." },
];

/** A stored, model-style proposal. The quote marked FABRICATED was written by hand to be false, to show what the check does. */
export const SAMPLE_PROPOSAL: Analysis = {
  summary: "A first-year student could not find the entrance and lost trust in the signs.",
  themes: [
    { title: "The entrance is hard to find", description: "The door faces away from where people arrive.", quotes: ["I walked around the whole outside twice because the entrance faces the parking lot", "one clear sign on the quad side that says the entrance is around the back"] },
    { title: "Maps and signs lose trust", description: "One wrong sign makes people stop reading the rest.", quotes: ["The paper map is out of date, it still shows the old cafe", "I stopped trusting signs after that", "the campus map app is completely useless" /* FABRICATED */] },
    { title: "Newcomers feel they should already know", description: "Asking for help feels embarrassing.", quotes: ["I felt silly, everyone else seemed to know where to go", "I kept apologizing to people studying"] },
  ],
  follow_ups: [],
};

export const SAMPLE_TRANSCRIPT = SAMPLE_TURNS.map((t) => `${t.who}: ${t.text}`).join("\n");

export type Span = { turn: number; start: number; end: number };
export type CheckedQuote = { id: string; text: string; verified: boolean; span: Span | null };
export type CheckedTheme = { title: string; description: string; quotes: CheckedQuote[] };
export type QuoteCheck = { transcript: typeof SAMPLE_TURNS; themes: CheckedTheme[]; proposed: number; verified: number };

/** Where a quote sits in one piece of text, matching the way groundedThemes compares: ignoring case and punctuation. Returns offsets into the original text. */
export function locateQuote(text: string, quote: string): [number, number] | null {
  const fold = (s: string) => {
    let out = "";
    const at: number[] = [];
    for (let i = 0; i < s.length; i++) {
      const c = s[i].toLowerCase();
      if (/[a-z0-9]/.test(c)) { out += c; at.push(i); }
      else if (out && !out.endsWith(" ")) { out += " "; at.push(i); }
    }
    return { out: out.trimEnd(), at };
  };
  const h = fold(text);
  const q = fold(quote).out;
  const i = q ? h.out.indexOf(q) : -1;
  return i < 0 ? null : [h.at[i], h.at[i + q.length - 1] + 1];
}

export function checkSample(proposal: Analysis = SAMPLE_PROPOSAL, turns = SAMPLE_TURNS): QuoteCheck {
  const transcript = turns.map((t) => `${t.who}: ${t.text}`).join("\n");
  const kept = new Set(groundedThemes(proposal, transcript).themes.flatMap((t) => t.quotes)); // the real verifier decides
  let n = 0;
  const themes = proposal.themes.map((t) => ({
    title: t.title,
    description: t.description,
    quotes: t.quotes.map((text) => {
      const verified = kept.has(text);
      let span: Span | null = null;
      if (verified) turns.some((turn, i) => { const r = locateQuote(turn.text, text); if (r) span = { turn: i, start: r[0], end: r[1] }; return Boolean(r); });
      return { id: `q${++n}`, text, verified, span };
    }),
  }));
  return { transcript: turns, themes, proposed: n, verified: themes.flatMap((t) => t.quotes).filter((q) => q.verified).length };
}
