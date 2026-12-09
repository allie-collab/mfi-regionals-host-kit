# Instructions for AI tools (Codex, Claude, Netlify's agent, and others)

This repo is the MFI Regionals 2027 "Hearts on Fire" Host Kit, live at https://mfi-regionals-2027.netlify.app/.
Mel designed the site. Every change must look like it belongs.

## Before you change anything
1. **Read `STYLE.md` and follow it exactly.** It covers the colors, fonts, layout, components and voice.
2. Reuse what's already there. Use the CSS variables at the top of `site/styles.css`, not new hex codes. Use the existing fonts, the `.btn` and `.cards` styles, and the `guides.js` pop-ups. Don't add new colors, fonts, libraries or design styles.
3. Put content in the file `STYLE.md` names for it. Most changes are words in `site/content.js` or `site/kit-data.js`.

## Rules that always apply
- **No private information on the site.** That means no phone numbers, street addresses, attendee lists, or email addresses other than the "Ask a question" address. The site and this repo are public.
- **Say "agenda."** Never use the other term for an event schedule.
- **MFI branding only.** Keep the site `noindex`.
- **Don't add outside services** (scripts, fonts, trackers, forms) without asking Allie.
- **Keep it accessible.** Keep the alt text, focus styles and keyboard use working, and keep the `prefers-reduced-motion` and Windows High Contrast rules.

## Before you finish
- Run `node --check` on every `.js` file you changed.
- Compare your change to the pages around it. It should look like Mel made it. If something new doesn't fit `STYLE.md`, stop and ask Allie or Mel instead of inventing a new style.
- If you change the design on purpose, update `STYLE.md` in the same change.
- Make every change through GitHub. Bigger changes go on a branch with a pull request, so Netlify builds a preview link first.
