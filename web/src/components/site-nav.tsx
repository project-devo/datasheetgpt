import Link from "next/link";
import { GITHUB_URL } from "@/lib/api";
import { ArrowIcon, GitHubIcon, Logo } from "./icons";

/** Top bar of the landing page. */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/70 bg-white/75 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          DatasheetGPT
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <a href="#how" className="hidden rounded-lg px-3 py-1.5 text-zinc-600 hover:text-zinc-900 sm:block">
            How it works
          </a>
          <a href="#results" className="hidden rounded-lg px-3 py-1.5 text-zinc-600 hover:text-zinc-900 sm:block">
            Results
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <GitHubIcon />
          </a>
          <Link
            href="/chat"
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 font-medium text-white hover:bg-zinc-700"
          >
            Open app
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
