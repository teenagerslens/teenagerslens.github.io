# The Teenagers' Lens — Design System (Monotone Ink & Silver)

Grounded in `frontend-design-direction` and `design-system` skills.

## 1. Direction
- **Purpose:** Daily 5 fact-checked global news briefings + teen reporter submissions & editor review desk.
- **Tone:** Timeless editorial monochrome — silver-print grayscale skyline hero, obsidian carbon ink, warm alabaster paper canvas, and tactile frosted glass.
- **Memorable Detail:** Rounded full-bleed grayscale architectural hero framing a floating dark-glass pill nav, live edition clock, classic white `Newsreader` serif masthead, and bottom-left frosted glass manifesto card.

## 2. Color Tokens
| Token | Value | Role |
|---|---|---|
| `--canvas` | `#f4f4f2` | Warm alabaster page background |
| `--surface` | `#ffffff` | Primary card & form surface |
| `--ink` | `#111111` | Primary carbon ink text & accents |
| `--ink-soft` | `#3a3a3a` | Secondary editorial copy |
| `--muted` | `#6e6e6e` | Metadata, dates, hints |
| `--rule` / `--rule-strong` | `#e4e4e0` / `#c9c9c3` | Hairlines & borders |
| `--fact-bg` / `--fact-ink` | `#f1f1ef` / `#171717` | Verified Fact callout (deep carbon border) |
| `--why-bg` / `--why-border` | `#f9f9f8` / `#8a8a86` | Why-it-matters callout (stone gray counterbalance) |
| `--glass-dark` | `rgba(14, 14, 16, 0.62)` | Floating top pill navigation |
| `--glass-light` | `rgba(255,255,255,0.20) → rgba(14,14,16,0.54)` | Hero manifesto frosted card |
| `--danger` | `#a32424` | Muted crimson for Decline / form errors |

## 3. Typography & Layout
- **Display & Editorial Serif:** `Newsreader`
- **UI & Body Sans:** `Plus Jakarta Sans`
- **Hero Artwork Filter:** `grayscale(100%) contrast(1.16) brightness(0.9)` over `hero-skyline.jpg` via `::before` pseudo-element.
