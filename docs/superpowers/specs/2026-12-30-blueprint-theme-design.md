# Blueprint Theme Design

**Date:** 2026-12-30  
**Status:** Approved  
**Preview reference:** `C:\Users\ADMIN\.gemini\antigravity\brain\caeccd91-ce0a-4adb-8cc9-7f9d35872226\scratch\theme-options.html` (Option B — Blueprint)

## Intent

Give DatasheetGPT a cohesive, professional, engineering-focused look ("Blueprint") across the landing page (`/`) and the chat page (`/chat`), supporting both light and dark modes with a user toggle.

## Goals

- Apply the Blueprint palette (cool slate neutrals, teal/cyan accent, tighter blueprint grid, monospace metric/citation figures) across `/` and `/chat` in both light and dark modes.
- Provide a light/dark toggle button in the landing navigation bar and the chat page header.
- Follow the OS `prefers-color-scheme` preference on first visit and persist the user's choice in `localStorage` under the key `theme` (`light` or `dark`).
- Avoid any flash of the wrong theme on reload by setting `data-theme` on `<html>` before paint via a small inline script.

## Non-goals

- No layout, content, or copy changes.
- No backend/API changes.
- No tri-state "system" toggle option.
- No new npm dependencies.

## Approaches Considered

1. **CSS variable tokens + Tailwind v4 `@custom-variant dark` (chosen):** Define light and dark colour tokens once in `web/src/app/globals.css`, map them in `@theme inline`, and reference semantic utilities (`bg-surface`, `text-fg`, `text-accent`, etc.) across components. Gives a single source of truth that is easy to adjust and keeps components clean.
2. **Sprinkling `dark:` classes on every element (rejected):** Scatters raw colours across hundreds of class lists, making consistency and future tweaks harder.
3. **Using a theme library such as `next-themes` (rejected):** Adds a dependency for functionality that takes ~20 lines of code.

## Palette & Tokens

All colours live in `web/src/app/globals.css` with `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));` and `@theme inline` mappings (`--color-<name>: var(--<name>)`).

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) | Purpose |
| --- | --- | --- | --- |
| `color-scheme` | `light` | `dark` | Native inputs, scrollbars, selects |
| `--bg` | `#f8fafc` | `#0b1220` | Page background |
| `--surface` | `#ffffff` | `#111a2e` | Cards, header, bands, composer |
| `--surface-2` | `#f1f5f9` | `#162238` | Chips, secondary fills, tracks |
| `--line` | `#e2e8f0` | `#1e293b` | Borders and dividers |
| `--fg` | `#0f172a` | `#e2e8f0` | Primary text |
| `--muted` | `#475569` | `#94a3b8` | Secondary text |
| `--subtle` | `#5b697d` | `#7c8ea6` | Labels, metadata, placeholders |
| `--accent` | `#0e7490` | `#22d3ee` | Brand/CTA accent, stats, icons |
| `--accent-hover` | `#155e75` | `#67e8f9` | Accent hover state |
| `--accent-soft` | `#ecfeff` | `rgb(34 211 238 / 0.12)` | Citation chip and icon tile bg |
| `--accent-text` | `#155e75` | `#67e8f9` | Text on `--accent-soft` |
| `--accent-line` | `#a5f3fc` | `rgb(34 211 238 / 0.30)` | Citation chip/hover border |
| `--on-accent` | `#ffffff` | `#082f49` | Text on `--accent` buttons/logo |
| `--bubble` | `#0f172a` | `#e2e8f0` | User question bubble bg |
| `--on-bubble` | `#f8fafc` | `#0b1220` | User question bubble text |
| `--code` | `#0b1220` | `#060b14` | Always-dark code/CTA panels |
| `--code-line` | `#1e293b` | `#1e293b` | Border for always-dark panels |
| `--focus` | `rgb(14 116 144 / 0.18)` | `rgb(34 211 238 / 0.24)` | Composer focus ring |
| `--grid` | `rgb(14 116 144 / 0.075)` | `rgb(34 211 238 / 0.06)` | Hero blueprint grid lines (28px) |

## Decisions & Calls Made

- First visit follows OS `prefers-color-scheme`; clicking the toggle persists the explicit choice in `localStorage` (`theme` = `"light" | "dark"`).
- Toggle is binary (light/dark) with no third "system" state.
- The "Try it" CTA band, calculator band, and calculator tool rows remain dark in both modes (`bg-code border border-code-line`).
- The hero headline rainbow gradient on "Get the page." becomes solid `text-accent`.
- Stats strip values and recall percentages use monospace (`font-mono`).

## Verification

- `pnpm build` in `web/` exits 0.
- No `zinc`, `indigo`, `violet`, or `sky-` utility classes remain under `web/src`.
- Both `/` and `/chat` visually inspected in light and dark modes, including reload while dark (no white flash), native select/focus ring readability, and zero hydration warnings in the browser console.
