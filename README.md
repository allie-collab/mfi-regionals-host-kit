# MFI Regionals 2027 Host Kit: "Hearts on Fire"

The website for MFI regional host pastors: **https://mfi-regionals-2027.netlify.app/**

Mel designed it. Anyone with the link can see it, and it's hidden from search engines.

## Start here
- **`STYLE.md`:** Mel's style guide. Every change, by a person or an AI, follows it.
- **`AGENTS.md`:** instructions that AI tools (Codex, Claude, Netlify's agent) read before making changes. `CLAUDE.md` points Claude to the same file.
- **How to make a change:** see the Google Doc "How to Change the Host Kit Website (GitHub) - MFI Regionals 2027" in the MFI 2027 Regional folder. Questions go to Allie.

## How it's published
- Netlify publishes the `site/` folder as-is (see `netlify.toml`). There's no build step.
- Saving a change to `main` puts it live in about a minute.
- A pull request gets its own preview link: `deploy-preview-<number>--mfi-regionals-2027.netlify.app`.
- **Never drag a zip into Netlify.** The next GitHub change will replace it.

## Where things live
| To change… | Open |
|---|---|
| Theme words, regionals, songs, Creative and Guides cards, contact email | `site/content.js` |
| Guide pop-ups (theme, ingredients, sample schedules, host checklist), sermon ideas, volunteer guide | `site/kit-data.js` |
| Map dot positions | `site/map-points.js` |
| Look and layout | `site/styles.css`, following `STYLE.md`. Ask Mel first. |

After any edit, check for typos: `node --check site/<file>.js`

## Notes
- The volunteer guide saves to Firebase (project `mfi-glc-2026`) through `site/tool.js`.
- `tools/import_sheet.py` was written for the older build. It would overwrite Mel's guide links and Resources setup, so don't run it without checking first.
- The older build's notes (skeleton, blue MFI look) are in the git history before Dec 2, 2026.
