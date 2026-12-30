import Link from "next/link";
import { GITHUB_URL } from "@/lib/api";
import { GitHubIcon, Logo } from "./icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Logo className="size-6" />
          <span>DatasheetGPT by Priyank. Answers come only from the datasheets; check the cited page before you build.</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/chat" className="hover:text-fg">
            Ask a question
          </Link>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-fg">
            <GitHubIcon className="size-3.5" />
            Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
