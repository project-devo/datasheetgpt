# Blueprint Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the Blueprint light/dark design system and theme toggle to the DatasheetGPT landing page (`/`) and chat page (`/chat`).

**Architecture:** Define Blueprint colour tokens as CSS custom properties in `web/src/app/globals.css`, expose them via Tailwind v4 `@theme inline` and `@custom-variant dark` keyed on `[data-theme="dark"]`, inject a tiny inline script in `web/src/app/layout.tsx` before paint to avoid theme flash, and swap hardcoded Tailwind palette classes across the shared chrome, landing page, and chat page to semantic tokens. No frontend test framework exists in this repo, so verification uses `pnpm build`, PowerShell `Select-String` audits, and live browser inspection.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, TypeScript, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-30-blueprint-theme-design.md`

## Global Constraints

- No new npm dependencies.
- Do not change page layout, copy, or API code.
- All theme colours come from CSS variable tokens in `web/src/app/globals.css`.
- Only touch files under `web/src/` (no changes outside `web/src/`).
- Persist theme in `localStorage` under key `theme` with values `"light"` or `"dark"`.
- Apply active theme via the `data-theme` attribute on `<html>` (`document.documentElement.dataset.theme`).

## Review Focus

1. Reload while in dark mode → no white flash because the inline script in `<head>` sets `data-theme` before paint (verified in Task 4).
2. `localStorage` blocked or throws (e.g. private browsing) → silently falls back to `"light"` on load and toggle still updates the DOM for the session (verified in Task 1 & Task 4).
3. Native controls (select dropdown, scrollbars, textarea) readable in dark mode → `color-scheme: light` / `color-scheme: dark` set per theme (verified in Task 4).
4. Waking (amber) notice, error (red) notice, and `"live"` (emerald) tag readable in dark mode → explicit `dark:` variants provided (verified in Tasks 2–4).
5. Zero React hydration warnings from the theme toggle → `ThemeToggle` holds no React state (`useState`/`useEffect`) and swaps sun/moon icons purely via CSS `dark:hidden` / `dark:block` (verified in Task 4).

---

### Task 1: Tokens, no-flash script, toggle, nav + footer

**Files:**
- Modify: `web/src/app/globals.css`
- Modify: `web/src/app/layout.tsx`
- Modify: `web/src/components/icons.tsx`
- Create: `web/src/components/theme-toggle.tsx`
- Modify: `web/src/components/site-nav.tsx`
- Modify: `web/src/components/site-footer.tsx`

**Interfaces:**
- Produces CSS custom properties and Tailwind v4 colour tokens: `bg`, `surface`, `surface-2`, `line`, `fg`, `muted`, `subtle`, `accent`, `accent-hover`, `accent-soft`, `accent-text`, `accent-line`, `on-accent`, `bubble`, `on-bubble`, `code`, `code-line`, `focus`, plus `--grid` for `.grid-bg`.
- Produces Tailwind v4 variant: `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
- Produces icons in `web/src/components/icons.tsx`: `SunIcon({ className?: string })` and `MoonIcon({ className?: string })`.
- Produces client component in `web/src/components/theme-toggle.tsx`: `ThemeToggle({ className?: string })`.

- [ ] **Step 1: Update `web/src/app/globals.css`**
  - Keep `@import "tailwindcss";` and add `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`.
  - In `@theme inline`, keep `--font-sans` and `--font-mono`, and map `--color-bg: var(--bg);` through `--color-focus: var(--focus);` for all 18 colour tokens (`bg`, `surface`, `surface-2`, `line`, `fg`, `muted`, `subtle`, `accent`, `accent-hover`, `accent-soft`, `accent-text`, `accent-line`, `on-accent`, `bubble`, `on-bubble`, `code`, `code-line`, `focus`).
  - Define `:root`:
    `color-scheme: light; --bg: #f8fafc; --surface: #ffffff; --surface-2: #f1f5f9; --line: #e2e8f0; --fg: #0f172a; --muted: #475569; --subtle: #64748b; --accent: #0e7490; --accent-hover: #155e75; --accent-soft: #ecfeff; --accent-text: #155e75; --accent-line: #a5f3fc; --on-accent: #ffffff; --bubble: #0f172a; --on-bubble: #f8fafc; --code: #0b1220; --code-line: #1e293b; --focus: rgb(14 116 144 / 0.18); --grid: rgb(14 116 144 / 0.075);`
  - Define `[data-theme="dark"]`:
    `color-scheme: dark; --bg: #0b1220; --surface: #111a2e; --surface-2: #162238; --line: #1e293b; --fg: #e2e8f0; --muted: #94a3b8; --subtle: #64748b; --accent: #22d3ee; --accent-hover: #67e8f9; --accent-soft: rgb(34 211 238 / 0.12); --accent-text: #67e8f9; --accent-line: rgb(34 211 238 / 0.30); --on-accent: #082f49; --bubble: #e2e8f0; --on-bubble: #0b1220; --code: #060b14; --code-line: #1e293b; --focus: rgb(34 211 238 / 0.24); --grid: rgb(34 211 238 / 0.06);`
  - Set `body { @apply bg-bg font-sans text-fg antialiased; }`.
  - Update `.grid-bg` to use `var(--grid)` for both axes and `background-size: 28px 28px;`, keeping the radial mask. Leave `.caret` and `.rise` unchanged.

- [ ] **Step 2: Add inline no-flash script in `web/src/app/layout.tsx`**
  - Define:
    `const themeScript = '(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t}catch(e){d.dataset.theme="light"}})()';`
  - Render `<html lang="en" className="scroll-smooth" suppressHydrationWarning>` with `<head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>` before `<body>`. Do not put `data-theme` in JSX.

- [ ] **Step 3: Update `Logo` and add `SunIcon` / `MoonIcon` in `web/src/components/icons.tsx`**
  - Change `Logo` from `bg-zinc-900 ... text-white` to `bg-accent ... text-on-accent`.
  - Add `MoonIcon({ className = "size-4" }: P)` using viewBox `0 0 24 24`, `{...stroke}`, path `M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z`.
  - Add `SunIcon({ className = "size-4" }: P)` using viewBox `0 0 24 24`, `{...stroke}`, `<circle cx="12" cy="12" r="4" />` and path `M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41`.

- [ ] **Step 4: Create `web/src/components/theme-toggle.tsx`**
  - `"use client";` component exporting `ThemeToggle({ className = "" }: { className?: string })`.
  - On click, read `document.documentElement.dataset.theme`, flip between `"dark"` and `"light"`, assign back to `document.documentElement.dataset.theme`, and wrap `localStorage.setItem("theme", next)` in `try {} catch {}`.
  - Hold zero React state (`useState`/`useEffect`).
  - Button: `type="button"`, `aria-label="Toggle dark mode"`, `title="Toggle dark mode"`, className `` `rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg ${className}` ``.
  - Render `<MoonIcon className="size-4 dark:hidden" />` and `<SunIcon className="hidden size-4 dark:block" />`.

- [ ] **Step 5: Update `web/src/components/site-nav.tsx` and `web/src/components/site-footer.tsx`**
  - `site-nav.tsx`: header `border-line bg-surface/75`; nav links `text-muted hover:text-fg`; GitHub link `text-muted hover:bg-surface-2 hover:text-fg`; insert `<ThemeToggle />` immediately before the `"Open app"` link; `"Open app"` button `bg-accent text-on-accent hover:bg-accent-hover`.
  - `site-footer.tsx`: footer `border-line`; text container `text-subtle`; hover links `hover:text-fg`.

- [ ] **Step 6: Verify build**
  - Run: `Set-Location web; pnpm build`
  - Expected: exit code 0 with no TypeScript or CSS errors.

- [ ] **Step 7: Commit**
  - Run: `git add web/src/app/globals.css web/src/app/layout.tsx web/src/components/icons.tsx web/src/components/theme-toggle.tsx web/src/components/site-nav.tsx web/src/components/site-footer.tsx; git commit -m "feat(web): blueprint theme tokens and dark mode toggle"`

---

### Task 2: Landing page restyle

**Files:**
- Modify: `web/src/app/page.tsx`

**Interfaces:**
- Consumes tokens and utilities from Task 1 (`bg-surface`, `bg-surface-2`, `border-line`, `text-fg`, `text-muted`, `text-subtle`, `text-accent`, `bg-accent`, `bg-accent-hover`, `bg-accent-soft`, `text-accent-text`, `ring-accent-line`, `text-on-accent`, `bg-bubble`, `text-on-bubble`, `bg-code`, `border-code-line`).

- [ ] **Step 1: Replace palette classes across `web/src/app/page.tsx`**
  - General mapping:
    - `bg-white` → `bg-surface`; `bg-zinc-50/60` bands → `bg-surface`; `bg-zinc-50` / `bg-zinc-100` fills (chips, tiles, bar tracks) → `bg-surface-2`
    - `border-zinc-100` / `border-zinc-200` (including `border-y`, `border-t`, `border-l`) → `border-line`
    - `text-zinc-900` / `text-zinc-800` → `text-fg`; `text-zinc-700` / `text-zinc-600` → `text-muted`; `text-zinc-500` / `text-zinc-400` → `text-subtle`
    - Primary button (`bg-zinc-900 text-white hover:bg-zinc-700`) → `bg-accent text-on-accent hover:bg-accent-hover`; secondary button → `border-line bg-surface text-fg hover:bg-surface-2`
    - Indigo eyebrow/icon/bullet/citation → `text-accent` / `bg-accent-soft text-accent` tiles / `bg-accent` bullets / `bg-accent-soft text-accent-text ring-accent-line` chips
    - User bubble → `bg-bubble text-on-bubble`
  - Always-dark blocks (calculator band, `"Try it"` band, inline code):
    - `bg-zinc-950` → `bg-code border border-code-line`
    - Inner `zinc-300` → `slate-300`, `zinc-400` → `slate-400`, `zinc-500` → `slate-500`
    - `indigo-300` tag → `cyan-300`; `indigo-500/30` glow → `cyan-400/20`
    - `"Open DatasheetGPT"` white button stays `bg-white text-slate-900 hover:bg-slate-200`
  - Specific overrides:
    - Hero H1 `"Get the page."` span → plain `text-accent` (remove rainbow gradient classes)
    - Hero pill → `border-line bg-surface/80 text-muted` (keep emerald dot)
    - `SampleAnswer` glow → single `bg-accent/15 blur-2xl` div (remove multi-colour gradient); card `border-line bg-surface`; window dots `bg-line`
    - Stats values → `font-mono text-accent`
    - Recall percentages → `font-mono text-fg`
    - Recall bars → tagged `bg-accent`, untagged `bg-subtle/40`, track `bg-surface-2`
    - `"live"` tag → `bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300`; `"best"` tag → `bg-accent-soft text-accent-text`
    - Host badges → `bg-surface-2 text-subtle`

- [ ] **Step 2: Audit for leftover classes and build**
  - Run: `Select-String -Path web/src/app/page.tsx -Pattern 'zinc|indigo|violet|sky-'`
  - Expected: no matches.
  - Run: `Set-Location web; pnpm build`
  - Expected: exit code 0.

- [ ] **Step 3: Commit**
  - Run: `git add web/src/app/page.tsx; git commit -m "feat(web): blueprint landing page"`

---

### Task 3: Chat page restyle

**Files:**
- Modify: `web/src/app/chat/page.tsx`

**Interfaces:**
- Consumes tokens from Task 1 and `ThemeToggle` from `web/src/components/theme-toggle.tsx`.

- [ ] **Step 1: Replace palette classes and add `ThemeToggle` in `web/src/app/chat/page.tsx`**
  - Import `ThemeToggle` from `@/components/theme-toggle`.
  - Apply the same general token mapping from Task 2.
  - Specific overrides:
    - Outer wrapper → `bg-bg`
    - Header → `border-line bg-surface/80`; place `<ThemeToggle />` between the `"New chat"` button and the GitHub link
    - `"New chat"` button → `border-line bg-surface text-muted hover:bg-surface-2`
    - Answer card → `border-line bg-surface`
    - `AnswerText` paragraph → `text-fg`
    - Linked citation badge → `bg-accent-soft text-accent-text ring-1 ring-accent-line hover:bg-accent-soft/70`; unlinked badge → `bg-surface-2 text-subtle`
    - Tool row → `bg-code border border-code-line text-slate-300`, `"="` separator `text-slate-500`, calculator badge stays emerald
    - Skeleton bars → `bg-surface-2`; status dot → `bg-accent`
    - Waking notice → add `dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200`
    - Error box → add `dark:bg-red-500/10 dark:text-red-300`
    - Source chips → `border-line bg-surface-2 text-muted hover:border-accent-line hover:bg-accent-soft hover:text-accent-text`
    - Example cards → `border-line bg-surface hover:border-accent-line`; tag `bg-surface-2 text-subtle`; arrow `text-subtle group-hover:text-accent`
    - Composer gradient → `from-bg via-bg/95`
    - Composer form → `border-line bg-surface focus-within:border-accent focus-within:ring-4 focus-within:ring-focus`
    - Textarea → `text-fg placeholder:text-subtle`
    - Part select → `border-line bg-surface-2 text-fg hover:bg-surface`
    - Send button → `bg-accent text-on-accent hover:bg-accent-hover disabled:bg-surface-2 disabled:text-subtle`

- [ ] **Step 2: Audit for leftover classes and build**
  - Run: `Select-String -Path web/src/app/chat/page.tsx -Pattern 'zinc|indigo|violet|sky-'`
  - Expected: no matches.
  - Run: `Set-Location web; pnpm build`
  - Expected: exit code 0.

- [ ] **Step 3: Commit**
  - Run: `git add web/src/app/chat/page.tsx; git commit -m "feat(web): blueprint chat page"`

---

### Task 4: Full verification

**Files:**
- Modify (only if visual/console review finds issues): files under `web/src/`

- [ ] **Step 1: Repo-wide leftover colour audit and production build**
  - Run: `Get-ChildItem web/src -Recurse -Include *.tsx,*.css | Select-String 'zinc|indigo|violet|sky-'`
  - Expected: zero matches.
  - Run: `Set-Location web; pnpm build`
  - Expected: exit code 0.

- [ ] **Step 2: Visual and runtime browser verification**
  - Start `pnpm dev` in `web/` as a daemon.
  - Delegate to a browser subagent (`Model: "flash"`) to open `http://localhost:3000/` and `http://localhost:3000/chat`:
    - Capture screenshots of both pages in light and dark mode using the toggle button.
    - Reload while in dark mode and confirm `data-theme="dark"` persists with no white flash.
    - Check the `<select>` dropdown and composer focus ring readability in dark mode.
    - Verify `localStorage` blocked/error fallback behavior (logic inspection or runtime check) and confirm zero React hydration warnings in console.
    - (Empty chat state is sufficient if the FastAPI backend is not running.)
  - Fix any visual or console issues found, re-run `pnpm build`, and commit with `fix(web): ...` if edits were needed.
  - Stop the dev server daemon when done.
