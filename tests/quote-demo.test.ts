// The public Quote check panel runs its stored fixtures through the same verifier as real interviews.
import assert from "node:assert/strict";
import { test } from "node:test";
import { groundedThemes } from "../src/lib/analysis";
import { SAMPLE_PROPOSAL, SAMPLE_TRANSCRIPT, checkSample, locateQuote } from "../src/lib/quote-demo";

const all = () => checkSample().themes.flatMap((t) => t.quotes);

test("exactly one sample quote is rejected, and it is the fabricated one", () => {
  const bad = all().filter((q) => !q.verified);
  assert.deepEqual(bad.map((q) => q.text), ["the campus map app is completely useless"]);
  assert.ok(!SAMPLE_TRANSCRIPT.toLowerCase().includes("campus map app"));
});

test("the counts agree with groundedThemes run directly", () => {
  const direct = groundedThemes(SAMPLE_PROPOSAL, SAMPLE_TRANSCRIPT).themes.reduce((n, t) => n + t.quotes.length, 0);
  const r = checkSample();
  assert.equal(r.verified, direct);
  assert.equal(r.proposed, direct + 1);
  assert.equal(r.verified, 6);
});

test("every verified quote has a span that reads back as the quote, and rejected ones have none", () => {
  const r = checkSample();
  for (const q of all()) {
    if (!q.verified) { assert.equal(q.span, null); continue; }
    assert.ok(q.span, q.text);
    const got = r.transcript[q.span.turn].text.slice(q.span.start, q.span.end);
    assert.equal(got.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), q.text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim());
  }
});

test("a quote that differs by case and punctuation is found, a changed word is not", () => {
  assert.deepEqual(locateQuote("Hello, big World!", "hello big world"), [0, 16]);
  assert.equal(locateQuote("Hello, big World!", "hello small world"), null);
});

test("a fabricated quote added to a fixture is dropped by the verifier", () => {
  const p = { ...SAMPLE_PROPOSAL, themes: [{ title: "t", description: "d", quotes: ["I stopped trusting signs after that", "nobody ever said this"] }] };
  const r = checkSample(p);
  assert.equal(r.verified, 1);
  assert.equal(r.proposed, 2);
});
