"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowIcon, ExternalIcon, GitHubIcon, Logo, PlusIcon, SendIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { askStream, Citation, EXAMPLES, GITHUB_URL, PARTS, StreamEvent, ToolRun, wakeServer } from "@/lib/api";

// Matches labels the model writes, like [LM358 p.4]
const LABEL_RE = /\[([A-Za-z0-9]+),?\s*p\.\s*(\d+)\]/g;

type Done = Extract<StreamEvent, { type: "done" }>;

/** One question and its answer. Each question is its own API call; the server keeps no history. */
type Turn = {
  id: number;
  question: string;
  part: string | null;
  answer: string;
  status: string;
  tools: ToolRun[];
  done: Done | null;
  error: string;
  loading: boolean;
  waking: boolean;
};

function partName(id: string) {
  return PARTS.find((p) => p.id === id)?.name ?? id.toUpperCase();
}

function formatTool(run: ToolRun) {
  const args = Object.entries(run.args)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  const out = run.result !== undefined ? Number(run.result.toPrecision(4)) : `error: ${run.error}`;
  return { call: `${run.tool}(${args})`, out: String(out) };
}

/** Answer text with each [PART p.N] label shown as a small inline badge (a link once its PDF link is known). */
function AnswerText({ text, citations, streaming }: { text: string; citations: Citation[]; streaming: boolean }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LABEL_RE)) {
    const at = m.index ?? 0;
    out.push(text.slice(last, at));
    const cite = citations.find((c) => c.part === m[1].toLowerCase() && c.page === Number(m[2]));
    const badge = "mx-0.5 rounded-md px-1.5 py-0.5 font-mono text-[0.78em] whitespace-nowrap";
    out.push(
      cite?.url ? (
        <a
          key={at}
          href={cite.url}
          target="_blank"
          rel="noreferrer"
          className={`${badge} bg-accent-soft text-accent-text ring-1 ring-accent-line hover:bg-accent-soft/70`}
        >
          {partName(cite.part)} p.{cite.page}
        </a>
      ) : (
        <span key={at} className={`${badge} bg-surface-2 text-subtle`}>
          {m[1]} p.{m[2]}
        </span>
      ),
    );
    last = at + m[0].length;
  }
  out.push(text.slice(last));
  return (
    <p className={`text-[16px] leading-7 text-fg whitespace-pre-wrap sm:text-[17px] sm:leading-8 ${streaming ? "caret" : ""}`}>
      {out}
    </p>
  );
}

function TurnView({ turn, android, scrollRef }: { turn: Turn; android: boolean; scrollRef?: React.Ref<HTMLDivElement> }) {
  const { done } = turn;
  return (
    <div ref={scrollRef} className="rise scroll-mt-20 space-y-4">
      {/* Question */}
      <div className="flex flex-col items-end gap-1.5">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-bubble px-4 py-2.5 text-[15px] text-on-bubble whitespace-pre-wrap">
          {turn.question}
        </div>
        {turn.part && <span className="font-mono text-[11px] text-subtle">only {partName(turn.part)}</span>}
      </div>

      {/* Answer */}
      <div className="flex gap-3">
        <Logo className="mt-1 size-7 shrink-0" />
        <div className="min-w-0 flex-1 rounded-2xl border border-line bg-surface p-5 shadow-[0_4px_20px_rgb(0,0,0,0.04)]">
          {turn.waking && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
              <span className="size-2 shrink-0 animate-ping rounded-full bg-amber-500" />
              Waking up the server. The free host sleeps when idle, so the first answer can take up to a minute.
            </div>
          )}

          {turn.tools.map((t, i) => {
            const { call, out } = formatTool(t);
            return (
              <div
                key={i}
                className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-code-line bg-code px-4 py-2.5 font-mono text-[13px] text-slate-300"
              >
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] text-emerald-400">calculator</span>
                <span className="break-all">{call}</span>
                <span className="text-slate-500">=</span>
                <span className="text-white">{out}</span>
              </div>
            );
          })}

          {!turn.answer && turn.loading && (
            <div className="space-y-2.5">
              <p className="flex items-center gap-2 text-sm text-subtle">
                <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                {turn.status || "Thinking"}...
              </p>
              <div className="h-3 w-11/12 animate-pulse rounded bg-surface-2" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-surface-2" />
            </div>
          )}

          {turn.answer && <AnswerText text={turn.answer} citations={done?.citations ?? []} streaming={turn.loading} />}
          {turn.error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{turn.error}</p>}

          {done && done.citations.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 text-[11px] font-medium tracking-wide text-subtle uppercase">Sources</p>
              <div className="flex flex-wrap gap-2">
                {done.citations.map((c) => (
                  <a
                    key={`${c.part}-${c.page}`}
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-sm text-muted transition hover:border-accent-line hover:bg-accent-soft hover:text-accent-text"
                  >
                    <span className="font-medium">{partName(c.part)}</span>
                    <span className="text-subtle">page {c.page}</span>
                    <ExternalIcon />
                  </a>
                ))}
              </div>
              {android && (
                <p className="mt-2 text-xs text-subtle">
                  On Android the PDF opens at page 1. Scroll to the page number shown on the chip.
                </p>
              )}
            </div>
          )}

          {done && (
            <p className="mt-4 font-mono text-[11px] text-subtle">
              {done.model} · {(done.latency_ms / 1000).toFixed(1)} s{done.cached ? " · cached" : ""}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [part, setPart] = useState("any");
  const [android, setAndroid] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastTurnRef = useRef<HTMLDivElement>(null);
  const startedFromLink = useRef(false);
  const busy = turns.some((t) => t.loading);

  useEffect(wakeServer, []);
  // Chrome on Android opens PDFs at page 1 and ignores #page=N, so tell the reader which page to go to.
  useEffect(() => setAndroid(/Android/i.test(navigator.userAgent)), []);

  // Landing page examples link here as /chat?q=..., so ask that question straight away.
  useEffect(() => {
    if (startedFromLink.current) return;
    startedFromLink.current = true;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      window.history.replaceState(null, "", "/chat");
      ask(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Bring each new question to the top of the screen, with its answer below it.
  const turnCount = turns.length;
  useEffect(() => {
    if (turnCount) lastTurnRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [turnCount]);

  async function ask(raw: string) {
    const q = raw.trim();
    if (q.length < 3 || busy) return;
    const id = Date.now();
    const chosen = part === "any" ? null : part;
    const update = (patch: Partial<Turn> | ((t: Turn) => Partial<Turn>)) =>
      setTurns((all) => all.map((t) => (t.id === id ? { ...t, ...(typeof patch === "function" ? patch(t) : patch) } : t)));

    setTurns((all) => [
      ...all,
      { id, question: q, part: chosen, answer: "", status: "Connecting", tools: [], done: null, error: "", loading: true, waking: false },
    ]);
    setQuestion("");
    // On a phone: close the keyboard so the answer is visible.
    inputRef.current?.blur();

    // Free Render sleeps when idle; if nothing arrives in 3 s, say so.
    let gotFirst = false;
    const wakeTimer = setTimeout(() => !gotFirst && update({ waking: true }), 3000);

    function onEvent(e: StreamEvent) {
      if (!gotFirst) {
        gotFirst = true;
        update({ waking: false });
      }
      if (e.type === "status") update({ status: e.text });
      else if (e.type === "token") update((t) => ({ status: "", answer: t.answer + e.text }));
      else if (e.type === "tool") update((t) => ({ tools: [...t.tools, e] }));
      else if (e.type === "retry") update({ answer: "", tools: [] });
      else if (e.type === "error") update({ error: e.message });
      else if (e.type === "done") update({ answer: e.answer, tools: e.tools ?? [], done: e });
    }

    try {
      await askStream(q, chosen, onEvent);
    } catch (err) {
      update({ error: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      clearTimeout(wakeTimer);
      update({ waking: false, status: "", loading: false });
    }
  }

  function newChat() {
    if (busy) return;
    setTurns([]);
    setQuestion("");
    window.scrollTo({ top: 0 });
    inputRef.current?.focus();
  }

  const empty = turns.length === 0;

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Logo />
            DatasheetGPT
          </Link>
          <div className="flex items-center gap-1 text-sm">
            {!empty && (
              <button
                onClick={newChat}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 font-medium text-muted hover:bg-surface-2 disabled:opacity-50"
              >
                <PlusIcon className="size-3.5" />
                New chat
              </button>
            )}
            <ThemeToggle />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg"
            >
              <GitHubIcon />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4">
        {empty ? (
          <section className="flex flex-1 flex-col justify-center py-10">
            <div className="text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">What do you want to look up?</h1>
              <p className="mx-auto mt-3 max-w-md text-subtle text-balance">
                Answers come from 8 manufacturer datasheets, with a link to the page for every value.
              </p>
            </div>
            <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
              {EXAMPLES.map(({ tag, q }, i) => (
                <button
                  key={q}
                  onClick={() => ask(q)}
                  className={`${i === EXAMPLES.length - 1 ? "sm:col-span-2" : ""} group flex items-start justify-between gap-3 rounded-xl border border-line bg-surface p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-accent-line hover:shadow-md`}
                >
                  <span>
                    <span className="mb-1.5 inline-block rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-subtle">
                      {tag}
                    </span>
                    <span className="block text-sm text-muted">{q}</span>
                  </span>
                  <ArrowIcon className="mt-6 size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-accent" />
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="space-y-10 pt-8 pb-6">
            {turns.map((t, i) => (
              <TurnView key={t.id} turn={t} android={android} scrollRef={i === turns.length - 1 ? lastTurnRef : undefined} />
            ))}
            {/* Room below the last answer so a new question can scroll to the top */}
            <div className="h-[40vh]" aria-hidden />
          </section>
        )}
      </main>

      {/* Composer, pinned to the bottom */}
      <div className="sticky bottom-0 z-20 bg-gradient-to-t from-bg via-bg/95 to-transparent pt-6">
        <div className="mx-auto max-w-3xl px-4 pb-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(question);
            }}
            className="rounded-2xl border border-line bg-surface p-2 shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition focus-within:border-accent focus-within:ring-4 focus-within:ring-focus"
          >
            <textarea
              ref={inputRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(question);
                }
              }}
              rows={2}
              maxLength={500}
              placeholder="Ask about a pin, a current, a voltage limit..."
              className="block w-full resize-none bg-transparent px-3 pt-2 text-[16px] text-fg outline-none placeholder:text-subtle"
            />
            <div className="flex items-center justify-between gap-2 px-1 pt-1">
              <select
                value={part}
                onChange={(e) => setPart(e.target.value)}
                aria-label="Search in"
                className="rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-sm text-fg outline-none hover:bg-surface"
              >
                <option value="any">All 8 datasheets</option>
                {PARTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={busy || question.trim().length < 3}
                aria-label="Ask"
                className="grid size-9 place-items-center rounded-xl bg-accent text-on-accent transition hover:bg-accent-hover disabled:bg-surface-2 disabled:text-subtle"
              >
                {busy ? <span className="size-3 animate-pulse rounded-sm bg-current" /> : <SendIcon />}
              </button>
            </div>
          </form>
          <p className="mt-2 text-center text-[11px] text-subtle">
            Answers come only from the datasheets. Check the cited page before you build.
          </p>
        </div>
      </div>
    </div>
  );
}
