# The Teenagers' Lens — Living Time-of-Day Editorial Design System

Grounded in `frontend-design-direction` and `design-system` skills.

## 1. Living Atmosphere (Automatic Time-of-Day Themes)
The entire site adapts automatically to the reader's local clock (`html[data-tod]`), while clicking the top-right edition clock lets any reader cycle through all four moods (`Morning → Day → Sunset → Night → Auto`):

| Window | `data-tod` | Mood & Palette | Hero Lighting |
|---|---|---|---|
| 05:00 – 10:59 | `morning` | Crisp morning sky blue (`#2558b8`) + warm paper ivory (`#faf8f4`) | Luminous sunrise watercolor |
| 11:00 – 16:59 | `day` | Vibrant royal cobalt (`#1d45b8`) + airy cool white (`#f6f8fc`) | Clear daylight cobalt |
| 17:00 – 20:59 | `sunset` | Golden hour terracotta (`#b84a27`) + warm cream (`#fbf6f0`) | Warm amber & rose dusk |
| 21:00 – 04:59 | `night` | Midnight indigo (`#0d1321`) + soft ivory & champagne gold (`#7da8ff` / `#e4b15d`) | Calm moonlit indigo |

## 2. Full-Screen Shuffled World Hero
- Home hero fills `100svh` edge-to-edge and randomly shuffles five matching watercolor/ink cityscapes (`hero-skyline.jpg` New York, `hero-seoul.jpg` Seoul, `hero-london.jpg` London, `hero-tokyo.jpg` Tokyo, `hero-paris.jpg` Paris) with a 6.5s crossfade.
- Scrolling down reveals **Editors' Daily 5** and **Community Articles** with subtle IntersectionObserver fade-up transitions.
