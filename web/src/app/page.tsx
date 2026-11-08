import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { WakeServer } from "@/components/wake-server";
import {
  ArrowIcon,
  BlocksIcon,
  CalcIcon,
  DocIcon,
  ExternalIcon,
  GitHubIcon,
  QuoteIcon,
  SearchIcon,
} from "@/components/icons";
import { EXAMPLES, GITHUB_URL, PARTS } from "@/lib/api";

// All numbers below come from results/runs.csv and the README (60 frozen questions, tag eval-v1).
const STATS = [
  { value: "82%", label: "Recall@5, live hybrid search", note: "up from 71% vector-only" },
  { value: "91%", label: "Recall@5 with a reranker", note: "best offline config" },
  { value: "88%", label: "Answers judged correct", note: "best config; 80% live" },
  { value: "5 / 5", label: "Unanswerable questions refused", note: "no made-up values" },
];

const RECALL = [
  { name: "256-token chunks", value: 69 },
  { name: "512-token chunks (baseline)", value: 71 },
  { name: "1024-token chunks", value: 74 },
  { name: "Hybrid search", value: 82, tag: "live" },
  { name: "Hybrid + MiniLM reranker", value: 82 },
  { name: "Hybrid + bge reranker", value: 91, tag: "best" },
];

const STEPS = [
  {
    icon: DocIcon,
    title: "Parse",
    body: "PyMuPDF reads every page and pdfplumber turns 707 tables into Markdown with their captions. Repeated headers and footers are stripped.",
  },
  {
    icon: BlocksIcon,
    title: "Chunk",
    body: "512-token chunks with overlap. Long tables are split between rows with the header repeated, so no value loses its column name.",
  },
  {
    icon: SearchIcon,
    title: "Hybrid search",
    body: "Vector search and keyword search each pick 20 chunks, merged with reciprocal rank fusion. Exact part numbers stop getting blurred.",
  },
  {
    icon: QuoteIcon,
    title: "Answer and cite",
    body: "The model answers only from the top 8 chunks, cites like [LM358 p.10], and says “Not found” when the datasheets don’t say.",
  },
];

const STACK = [
  { group: "Frontend", items: ["Next.js 16 + React 19", "Tailwind CSS 4", "Streams tokens over SSE"], host: "Vercel" },
  { group: "API", items: ["FastAPI, POST /ask/stream", "Answer cache in Postgres", "Retries while the host wakes"], host: "Render" },
  { group: "Retrieval", items: ["Neon Postgres + pgvector (HNSW)", "Full-text search (GIN)", "bge-small embeddings on CPU"], host: "Neon" },
  { group: "Models", items: ["Gemini Flash-Lite", "Groq gpt-oss-20b fallback", "Calculator tools via function calling"], host: "Free tiers" },
];

/** A real answer from the app (LM358 example), shown as a static preview in the hero. */
function SampleAnswer() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-indigo-200/60 via-sky-100/50 to-violet-200/60 blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_20px_60px_-15px_rgb(0,0,0,0.15)]">
        <div className="flex items-center gap-1.5 border-b border-zinc-100 px-4 py-3">
          <span className="size-2.5 rounded-full bg-zinc-200" />
          <span className="size-2.5 rounded-full bg-zinc-200" />
          <span className="size-2.5 rounded-full bg-zinc-200" />
          <span className="ml-3 font-mono text-[11px] text-zinc-400">datasheetgpt.vercel.app/chat</span>
        </div>
        <div className="space-y-4 p-5">
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-zinc-900 px-4 py-2.5 text-sm text-white">
            What is the typical input offset voltage of the LM358 at 25 °C?
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px] text-zinc-500">
            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5">hybrid search</span>
            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5">8 chunks</span>
            <span className="rounded-md bg-zinc-100 px-1.5 py-0.5">LM358 filter</span>
          </div>
          <p className="text-[15px] leading-7 text-zinc-800">
            The typical input offset voltage of the LM358 at 25 °C is <strong className="font-semibold">3 mV</strong>
            <span className="mx-1 rounded-md bg-indigo-50 px-1.5 py-0.5 font-mono text-[0.78em] text-indigo-700 ring-1 ring-indigo-200">
              LM358 p.10
            </span>
          </p>
          <div className="border-t border-zinc-100 pt-3">
            <p className="mb-2 text-[11px] font-medium tracking-wide text-zinc-400 uppercase">Sources</p>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-700">
              <span className="font-medium">LM358</span>
              <span className="text-zinc-400">page 10</span>
              <ExternalIcon />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-medium text-indigo-600">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
      {body && <p className="mt-4 text-lg text-zinc-600 text-pretty">{body}</p>}
    </div>
  );
}

export default function Landing() {
  return (
    <>
      <WakeServer />
      <SiteNav />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[640px]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-20 sm:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/80 px-3 py-1 text-xs text-zinc-600 shadow-sm">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                RAG over 8 real datasheets, 1,099 pages
              </span>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                Ask your datasheets.{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent">
                  Get the page.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-lg text-zinc-600 text-pretty">
                Ask about a pin, a current or a voltage limit on the ESP32, STM32, ATmega328P, LM358 and more. Every answer is
                pulled from the manufacturer&apos;s PDF and links to the exact page it came from.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700"
                >
                  Ask a question
                  <ArrowIcon />
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-3 text-sm font-medium text-zinc-800 transition hover:border-zinc-300 hover:bg-zinc-50"
                >
                  <GitHubIcon />
                  View the code
                </a>
              </div>
              <p className="mt-6 text-sm text-zinc-500">
                Measured on 60 questions written and frozen before any experiment.
              </p>
            </div>
            <SampleAnswer />
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-zinc-200 bg-zinc-50/60">
          <div className="mx-auto grid max-w-6xl grid-cols-2 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={`px-5 py-8 ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-zinc-200`}
              >
                <div className="text-3xl font-semibold tracking-tight sm:text-4xl">{s.value}</div>
                <div className="mt-1 text-sm font-medium text-zinc-800">{s.label}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{s.note}</div>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:py-24">
          <SectionHead
            eyebrow="How it works"
            title="From a 653-page PDF to one cited sentence"
            body="The datasheets are parsed and indexed once, offline. At question time, two kinds of search find the right chunks and the model answers only from them."
          />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon />
                  </span>
                  <span className="font-mono text-xs text-zinc-400">0{i + 1}</span>
                </div>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-600">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-zinc-950 p-6 text-zinc-300 sm:flex-row sm:items-center">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CalcIcon />
            </span>
            <p className="text-sm leading-6">
              <span className="font-medium text-white">Calculator tools.</span> When a question needs arithmetic, like a
              voltage divider or a unit conversion, the model calls a small Python tool instead of guessing the number.
            </p>
            <code className="shrink-0 rounded-lg bg-white/5 px-3 py-1.5 font-mono text-xs text-zinc-400">
              voltage_divider(vin=3.3, r1=10000, r2=4700) = <span className="text-white">1.055</span>
            </code>
          </div>
        </section>

        {/* Results */}
        <section id="results" className="scroll-mt-20 border-t border-zinc-200 bg-zinc-50/60">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:py-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <SectionHead
              eyebrow="Results"
              title="Every change was measured on the same 60 questions"
              body="Adding keyword search to vector search gave the biggest cheap gain, because questions name exact part numbers and parameters that embeddings blur. A cross-encoder reranker goes further, but needs about 1 GB of RAM, so the live app runs hybrid search."
            />
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="mb-5 flex items-baseline justify-between">
                <p className="font-medium">Recall@5 by configuration</p>
                <p className="text-xs text-zinc-500">right page in the top 5 chunks</p>
              </div>
              <ul className="space-y-3.5">
                {RECALL.map((r) => (
                  <li key={r.name}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-zinc-700">
                        {r.name}
                        {r.tag && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium uppercase ${r.tag === "live" ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-indigo-700"}`}
                          >
                            {r.tag}
                          </span>
                        )}
                      </span>
                      <span className="font-mono text-zinc-900">{r.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-zinc-100">
                      <div
                        className={`h-2 rounded-full ${r.tag ? "bg-gradient-to-r from-indigo-500 to-violet-500" : "bg-zinc-300"}`}
                        style={{ width: `${r.value}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-zinc-500">
                Reranker also doubled recall@1, 31% to 62%. Full table in the README.
              </p>
            </div>
          </div>
        </section>

        {/* Datasheets */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
          <SectionHead
            eyebrow="Coverage"
            title="8 datasheets, 3,094 searchable chunks"
            body="Microcontrollers, analog parts and a sensor, picked so the questions range from one-line lookups to dense electrical tables."
          />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PARTS.map((p) => (
              <div key={p.id} className="rounded-xl border border-zinc-200 bg-white p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-sm font-semibold">{p.name}</span>
                  <span className="text-xs text-zinc-400">{p.pages} pp</span>
                </div>
                <div className="mt-1 text-sm text-zinc-600">{p.kind}</div>
                <div className="mt-0.5 text-xs text-zinc-400">{p.maker}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Under the hood */}
        <section className="border-t border-zinc-200 bg-zinc-50/60">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
            <SectionHead
              eyebrow="Under the hood"
              title="Built on free tiers, end to end"
              body="No paid model APIs. The whole system runs on free hosting, which is why the first question after a quiet spell takes a moment while the API wakes up."
            />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STACK.map((s) => (
                <div key={s.group} className="rounded-2xl border border-zinc-200 bg-white p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{s.group}</h3>
                    <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500">{s.host}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-zinc-600">
                    {s.items.map((it) => (
                      <li key={it} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-indigo-400" />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Try it */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
          <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-6 py-12 sm:px-12">
            <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-indigo-500/30 blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight text-white text-balance">Try it on a real question</h2>
                <p className="mt-3 text-zinc-400">Pick one to start, or open the app and ask your own.</p>
                <Link
                  href="/chat"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-zinc-900 transition hover:bg-zinc-200"
                >
                  Open DatasheetGPT
                  <ArrowIcon />
                </Link>
              </div>
              <div className="grid gap-2">
                {EXAMPLES.slice(0, 4).map((e) => (
                  <Link
                    key={e.q}
                    href={`/chat?q=${encodeURIComponent(e.q)}`}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-200 transition hover:border-white/20 hover:bg-white/10"
                  >
                    <span>
                      <span className="mr-2 font-mono text-xs text-indigo-300">{e.tag}</span>
                      {e.q}
                    </span>
                    <ArrowIcon className="size-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
