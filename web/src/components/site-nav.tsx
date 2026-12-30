import Link from "next/link";
import { GITHUB_URL } from "@/lib/api";
import { ArrowIcon, GitHubIcon, Logo } from "./icons";
import { ThemeToggle } from "./theme-toggle";

/** Top bar of the landing page. */
export function SiteNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/75 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          DatasheetGPT
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <a href="#how" className="hidden rounded-lg px-3 py-1.5 text-muted hover:text-fg sm:block">
            How it works
          </a>
          <a href="#results" className="hidden rounded-lg px-3 py-1.5 text-muted hover:text-fg sm:block">
            Results
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg"
          >
            <GitHubIcon />
          </a>
          <ThemeToggle />
          <Link
            href="/chat"
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 font-medium text-on-accent hover:bg-accent-hover"
          >
            Open app
            <ArrowIcon className="size-3.5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
