import Link from "next/link";
import { QuoteCheck } from "@/components/QuoteCheck";
import { checkSample } from "@/lib/quote-demo";

export const metadata = { title: "Handover · AI proposes, code enforces", description: "Every quote an AI pulls from a research interview is checked against the transcript in code. Quotes that are not there are dropped." };

const VIDEO = "https://youtu.be/5ULRvvWC-4g";
const btn = "inline-flex items-center rounded-full px-5 py-3 text-sm font-semibold";

export default async function Welcome({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  const unavailable = (await searchParams).demo === "unavailable";
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold">Skip to content</a>
      <header className="mx-auto flex w-full max-w-6xl items-center gap-2.5 px-5 py-4">
        <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-[11px] bg-crimson font-heading text-lg font-bold text-white">H</span>
        <span className="font-heading text-2xl font-bold">Handover</span>
        <nav aria-label="Account" className="ml-auto flex items-center gap-4 text-sm font-semibold">
          <Link href="/login" className="text-ink underline underline-offset-4">Sign in</Link>
          <Link href="/signup?fresh=1" className="text-crimson underline underline-offset-4">Request access</Link>
        </nav>
      </header>

      <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pb-16">
        <section aria-labelledby="hero" className="max-w-3xl pt-6">
          <h1 id="hero" className="font-heading text-4xl font-bold leading-tight sm:text-5xl">Handover keeps what a research lab knows when students and research assistants leave.</h1>
          <p className="mt-4 text-lg">Labs run on people who rotate every year or two. Handover turns weekly check-ins, interview recordings and project plans into one project memory the next person can pick up, with an AI that reads and a professor who approves.</p>
          <h2 className="mt-6 font-heading text-xl font-bold">The idea: AI proposes, code enforces</h2>
          <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-lg">
            <li>The AI reads a research interview and proposes themes with quotes.</li>
            <li>Code checks each quote word for word against the transcript and drops the ones that are not there.</li>
            <li>A person approves what is left. Nothing is shared without that.</li>
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <form method="post" action="/demo/enter"><button className={`${btn} bg-crimson text-white`}>Open the full demo app</button></form>
            <Link href="/signup?fresh=1" className={`${btn} bg-surface text-crimson ring-2 ring-crimson`}>Request access / create a lab</Link>
            <a href={VIDEO} className="text-sm font-semibold text-ink underline underline-offset-4">Watch the demo video (YouTube, 3 min)</a>
          </div>
          {unavailable && <p role="alert" className="mt-4 rounded-xl bg-crimson-soft px-3.5 py-2.5 text-sm font-semibold text-crimson">The demo sign-in is not available right now. You can still watch the video or create a lab.</p>}
          <p className="mt-3 text-sm">Inside the demo: a lab dashboard with the weekly digest, a study with interview evidence and verified quotes, a handoff pack for a student who is leaving, and the workload limits.</p>
          <p className="mt-3 text-sm text-muted">The demo is read-only and uses made-up people and interviews. No real data, no authenticator code.</p>
        </section>

        <section aria-labelledby="qc">
          <h2 id="qc" className="font-heading text-3xl font-bold">Quote check</h2>
          <p className="mb-4 mt-1 max-w-2xl text-muted">Pick a verified quote to see its exact words highlighted in the transcript. Switch views to compare with an AI answer that nobody checked.</p>
          <QuoteCheck data={checkSample()} />
        </section>

        <section aria-labelledby="more" className="max-w-3xl">
          <h2 id="more" className="font-heading text-2xl font-bold">What else is in the app</h2>
          <p className="mt-1">Handover is a project memory for human-subjects research labs: weekly check-ins, interviews under consent, evidence across studies, handoffs when someone leaves, and workload limits that code enforces. It does not use retrieval or embeddings; the model reads the text it is given and code checks the result.</p>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 text-sm text-muted">Built solo for the Meta Global AI Developer Hackathon with Meta Muse. All demo data is made up.</footer>
    </>
  );
}
