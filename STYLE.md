# Host Kit style guide ("Hearts on Fire")

Mel designed the live site. This guide records her choices so every change, whether made by Allie, Claude, Mel, or Netlify's agent, looks like it belongs.

Written Dec 9, 2026 from `site/styles.css`, `site/index.html` and `site/tool.js`. When the code and this guide disagree, **the code wins**. Update this guide when the design changes on purpose.

## The look in one line
The site looks like the theme poster: warm near-black, blazing orange, tall condensed display type, film grain, and things that "catch fire" (glow orange) when you hover, focus or scroll.

## Colors
Always use the CSS variables, never raw hex codes. They're defined at the top of `styles.css`.

| Variable | Value | Use |
|---|---|---|
| `--black` / `--bg` | `#0b0806` | Page background |
| `--surface` | `#18100c` | Cards and panels on dark |
| `--line` | `#3b2419` | Borders and dividers |
| `--ink` | `#fff4ec` | Main text |
| `--muted` | `#cdb3a4` | Leads, notes, secondary text |
| `--fire` | `#ff5b1f` | The orange: primary buttons, logo ring, underlines, glows |
| `--fire-hot` | `#ff8a3d` | Hover state of orange things |
| `--accent` | `#ff6a2b` | Orange text on dark (eyebrows, section numbers) |
| `--ember` | `#c3300a` | Deep red in fire effects |
| `--focus` | `#ffb27a` | Keyboard focus ring |
| `--bone` | `#f6e4d6` | Pale warm white (rare) |

- **Bands:** a section is dark by default. `class="band-fire"` turns it orange, with black text and black buttons (used for "Ask a question"). Inside a band, the variables swap by themselves, so don't hard-code colors.
- **Contrast:** checked for WCAG AA in both bands (see the comment at the top of `styles.css`). Any new color pair needs at least 4.5:1 for text.

## Type
All fonts are stored in `site/fonts/`, so nothing loads from Google.

| Variable | Font | Use |
|---|---|---|
| `--font-display` | **Anton** | `h1`–`h3`: always UPPERCASE, tight line height (.88–.95), very large (`h2` is `clamp(3rem, 10vw, 7.5rem)`) |
| `--font-label` | **Oswald** | Eyebrows, nav, buttons, tags: UPPERCASE, wide letter-spacing (.14–.3em) |
| `--font-text` | Helvetica Neue / Arial | Body copy, 1.05rem / 1.6 |
| `--font-mono` | **Space Mono** | Bible references and small "data" bits |

- **Eyebrow pattern:** a small orange Oswald label (`.eyebrow`) sits above a big Anton heading, with a muted lead paragraph (`.section-lead`, max 62ch) under it.
- **Section numbers:** main sections are numbered poster-style ("01 /", "02 /") with a CSS counter. When you add a main section, add its id to the counter rule in `styles.css`.

## Layout
- **Full-width bands:** each `section` is a full-width band, with content held to **1088px** wide by padding, so there are no wrapper divs. Bands use 96px of vertical padding.
- **Sticky header:** a thin translucent black bar with the MFI ring logo, the nav, and the orange outline "Ask a question" pill.
- **Mobile-first:** single column, with grids opening up at about 900–960px. The nav scrolls sideways on phones.
- **Corners are square.** `border-radius: 0` on buttons and cards. The only round things are the logo ring, the progress ring, the map pins and the "Ask" pill.

## Components (reuse, don't reinvent)
| Need | Use |
|---|---|
| Button | `.btn` (outline, square, 52px tall). `.btn.primary` is solid orange. On hover it glows orange and lifts 2px. |
| Grid of link cards | `.cards` list. Cards "catch fire" (turn orange) on hover. |
| Small label/tag | `.tag`, `.chip`, `.badge` |
| Empty state | `p.empty-note` ("…coming soon.") |
| Placeholder for something not ready | the `soon-*` classes (stamp, overlay, ember shimmer) |
| Pop-up guide | `guides.js` dialogs (`.guide-*`), each with a "Print or save as PDF" button. The theme guide, the ingredients guide (`#guide-ingredients`, short paragraphs with a "Try this" tip, `.ing-try`), the sample schedules and the sample host checklist (`#guide-checklist`) all use it. Content lives in `kit-data.js`. |
| Tool page (volunteer guide) | `volunteer.html` with `tool.js` (the checklist builder is retired, and `checklist.html` now redirects to the pop-up) and the `.tool-*`, `.work-*`, `.phase*`, `.tasks`, `.ring`, `.log-*` classes |
| Form field | `.vf-wrap` > `.vf-label` + `.vf` |

## Motion and effects
- **Film grain** over everything (`body::after`, `grain.svg`).
- **Fire cursor** (`fire.js`): a glowing blob replaces the mouse arrow on desktop, and turns into a white arrow while a pop-up is open.
- **Glows:** use `box-shadow` / `text-shadow` in `rgba(255, 91, 31, …)`. No other glow colors.
- **Scroll-in glow:** `fire.js` adds the classes, and without it everything simply shows.
- **Accessibility:** every animation must stop under `prefers-reduced-motion`, and the site must still work in Windows High Contrast (`forced-colors`). Mel has rules for both. Keep them working.

## Voice
- **Headings:** short and punchy, UPPERCASE through CSS (write them in normal case in the HTML).
- **Body copy:** warm, plain and pastoral. "Your regional," "your team." Short sentences.
- **Words to use:** "agenda," never the other term. "MFI Office" is the name used in the current Host Checklist doc.

## Where content lives
| Content | File |
|---|---|
| Theme words, regionals, songs, Creative and Guides cards, contact email | `site/content.js` |
| Guide pop-ups, schedules, sermon ideas, **host checklist tasks** (shown in the sample pop-up), volunteer guide | `site/kit-data.js` |
| Map dot positions | `site/map-points.js` |

## Rules that always apply
- No private info on the site: no phone numbers, street addresses or attendee lists.
- No Sun City branding or data.
- The site is marked `noindex`, so search engines don't list it. Keep it that way.
- Saved data (volunteer guides) goes to Firebase project `mfi-glc-2026` via `tool.js`. Don't add other outside services without asking Allie. If you do, the `_headers` security policy has to list them.
