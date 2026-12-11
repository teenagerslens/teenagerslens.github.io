# The Teenagers' Lens — Design System

Grounded in `frontend-design-direction` and `design-system` skills, inspired by the luminous cobalt-blue editorial aesthetic of *The General Intelligence Company of New York*.

## 1. Direction
- **Purpose:** Daily 5 fact-checked global news briefings + teen reporter submissions & editor review desk.
- **Audience:** Grades 6–12 readers and teen journalists scanning daily global news and submitting reported stories.
- **Tone:** Calm, luminous, editorial, authoritative yet youthful — classic newspaper serif paired with airy atmospheric blue illustration and tactile frosted glass.
- **Memorable Detail:** Full-bleed rounded cobalt skyline hero framing a floating dark-glass pill nav, live edition clock, classic white serif masthead, and a bottom-left frosted glass manifesto card.

## 2. Color Tokens
| Token | Value | Role |
|---|---|---|
| `--canvas` | `#f5f6f9` | Page background canvas |
| `--surface` | `#ffffff` | Primary card & form surface |
| `--ink` | `#0f172a` | Primary editorial text |
| `--muted` | `#526076` | Secondary metadata, dates, hints |
| `--rule` | `#e2e7f0` | Hairline dividers & card borders |
| `--cobalt` | `#1d45b8` | Brand primary accent, active states, links |
| `--cobalt-deep` | `#122b7a` | High-contrast hover & active pill fill |
| `--fact-bg` | `#eff4ff` | Verified Fact callout background |
| `--fact-ink` | `#1b3d8f` | Verified Fact label & border |
| `--why-bg` | `#fdf6e7` | Why-it-matters callout background (warm counterbalance) |
| `--why-ink` | `#8f5600` | Why-it-matters label & border |
| `--glass-dark` | `rgba(13, 23, 56, 0.54)` | Floating top pill navigation |
| `--glass-light` | `rgba(225, 236, 255, 0.22)` | Hero manifesto frosted card |
| `--danger` | `#c02929` | Decline / error state |
| `--ok-bg` / `--ok-ink` | `#e6f6ec` / `#166534` | Published / success notice |

## 3. Typography
- **Display & Editorial Serif:** `Newsreader` (Google Fonts, fallback `Iowan Old Style`, `Georgia`, `serif`) — hero masthead, briefing/article headlines, long-form article body.
- **UI & Body Sans:** `Plus Jakarta Sans` (Google Fonts, fallback `-apple-system`, `Segoe UI`, `sans-serif`) — navigation, chips, labels, forms, Fact/Why summaries.
- **Scale:** Hero `clamp(40px, 6vw, 72px)` · Page Title `clamp(30px, 4.5vw, 46px)` · Section H2 `clamp(24px, 3.2vw, 32px)` · Card Title `20px` · Body `16px–17px` · Micro/Kicker `11px–12px` uppercase.

## 4. Spacing, Radii & Motion
- **Layout:** Hero frame `max-width: 1220px` (`border-radius: 24px`), editorial main grid `max-width: 1080px`, focused reading/writing column `max-width: 760px`.
- **Card Radii:** Hero `24px`, glass card `16px`, nav pill `14px`, editorial cards `14px`, inputs/buttons `10px`, chips `999px`.
- **Motion:** Subtle `180ms cubic-bezier(0.2, 0.8, 0.2, 1)` hover & focus transitions; fully disabled under `prefers-reduced-motion: reduce`.

## 5. Accessibility & Anti-Slop Guardrails
- Glass surfaces always sit over a controlled gradient scrim so text contrast exceeds 4.5:1.
- Never nest cards inside cards; keep forms and review controls calm and high-contrast.
- Preserve every interactive ID (`#who`, `#latest`, `#community`, `#archive`, `#write`, `#review`, `#article`, `#briefing`) so live Supabase Auth and RLS work unchanged.
