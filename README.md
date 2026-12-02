# MFI Regionals 2027 Host Kit: "Hearts on Fire"

> **Dec 2, 2026: the live site is Mel's version.** It's in `site/`, taken from Netlify deploy 6b0f192b, plus Allie's Nov 30 regional updates and a Southeast map dot.
> Netlify publishes `site/` as-is (see `netlify.toml`). Mel's version adds `kit-data.js`, `guides.js`, `sermons.js`, the map, and checklist and volunteer pages that save to Firebase (project mfi-glc-2026).
> **Much of the file list and update notes below describe the older build.** `tools/import_sheet.py` now writes to `site/content.js`, but it would overwrite Mel's guide links and Resources setup, so don't run it on the live site without checking first.


One page where MFI regional host pastors get everything for 2027. It's read-only: nothing is submitted or stored. Sections, top to bottom:
1. **Theme and vision**
2. **Regionals:** a card for each regional
3. **Inspiration:** sermon ideas as cards, each with a big idea, an application and key verses. The content matches the Inspiration doc for Danny. The skeleton was retired on Nov 30, 2026: `skeleton.js` was moved to `Web App Builder/projects/_archive/`, and the importer ignores bone names.
4. **Resources:** suggested songs, creative and guides in one section
5. **Ask a question**

- **For:** host pastors (anyone with the link). Hidden from search engines (`noindex`).
- **Look:** MFI's own brand, matched to mfiglobal.org (Nov 17, 2026):
  - **Colors:** near-black #1D1D1D, white, off-white #E6E6DA, and MFI blue #0D4FB0.
  - **Fonts:** Helvetica Neue stands in for MFI's licensed Neue Haas Grotesk. Small labels and buttons use Space Mono (Open Font License), stored in `fonts/` so nothing loads from Google.
  - **Header:** the MFI circle mark is drawn in text. Swap in the official logo file when Creative has one.
  - **Skeleton:** white line art on a black band. It's redrawn in code after the anatomy-chart reference Allie chose (Nov 17): a barrel rib cage drawn as bands, the spine showing below, a wide pelvis, round kneecaps, and front-view feet. The viewer's left arm is held out with the palm forward and the right arm hangs at the side.
  - MFI branding only.
  - When the 2027 "Hearts on Fire" theme branding (logo, colors, fonts) is ready, change the color tokens at the top of `styles.css`.
  - If MFI adds this site's domain to their Adobe Fonts kit, the real Neue Haas Grotesk will load with no other change.
- **Hosting:** Netlify (Allie's individual account for now), planned at `regionals.mficonference.org`. The domain isn't confirmed yet.
- **Status:** first Netlify upload, Nov 30, 2026 (draft content, link not yet shared). Upload the folder `MFI/owner_inbox/MFI Host Kit - Netlify upload` (site files only).

## Files
| File | What it is |
|---|---|
| `content.js` | **All words, dates and links**, including the year and theme. Generated from the content sheet by `tools/import_sheet.py`; to change content, edit the sheet and re-import. |
| `index.html` | Page structure (no year or theme written in it) |
| `styles.css` | Look: color tokens at the top, one block per band (light, dark, blue), plus dark mode, Windows High Contrast, and print |
| `fonts/` | Space Mono font files (Latin set, about 19 KB total) and their license note |
| `app.js` | Wiring (fills the page from `content.js`) |
| `noscript.css` | Shows the "needs JavaScript" message right away when scripts are off |
| `tools/import_sheet.py` | Turns the content sheet into `content.js` (see "pull the content" below). For maintainers; the page doesn't use it. |
| `_headers` | Netlify security headers |
| `netlify.toml` | Tells Netlify to publish only the site files (not this README or `tools/`) |

## How to update the content
Team members don't edit this folder. They fill in the shared content sheet. The template is `MFI/owner_inbox/MFI Regionals 2027 - Host Kit Content (to fill in).xlsx`, uploaded to MFI's Google Drive. It has one tab per section: Welcome, Regionals, Inspiration, Songs, Creative (named Media before Nov 19) and Guides.

When Allie says "pull the content":
1. **Get the sheet.** Download the latest copy from MFI's Drive, or use one dropped into `MFI/team_inbox/`. The Google connection here is read-only, so it can read the sheet but not save to it.
2. **Check what changed.** Compare it with the last copy and tell Allie, including any rows or columns she or the team changed by hand.
3. **Import it.** This writes `content.js`:
   ```bash
   python3 tools/import_sheet.py "path/to/Host Kit Content.xlsx"
   ```
   Add `--launch` to use only Approved rows. Without it, every row that has content is used.
   - **Columns:** the importer finds columns by header text, so columns can be moved, and optional columns can be deleted (Allie removed the Songs "Key" column on Nov 18; keys are no longer used). A few columns are required:
     - Welcome: Field and Content
     - Regionals: Regional, Start date and End date
     - Inspiration: Title
     - Songs: Song title
     - Creative and Guides: Item

     If a required column is missing or renamed, the import stops with a plain message naming it and leaves `content.js` untouched.
   - **Dates:** these must be real dates (typed like 3/1/2027). Anything else is reported and shows as "Dates TBA".
   - **Warnings:** it also warns about empty Welcome fields, empty sections, rows with content but no Title, and link cells with text but no link. In `--launch` mode, that's how you spot rows that aren't Approved yet.
   - **Example row:** it skips the gray example row on the Songs tab.
   - **Draft note:** the "Draft sermon ideas" note stays until every Inspiration row is Approved.
   - **Requirement:** it needs `openpyxl` (`python3 -m pip install --user openpyxl`).
4. **Check it.** Run `node --check content.js` and the QA check.
5. **Republish** the preview.

`tools/` is only for maintainers and isn't needed by the page. It's safe to leave it out of a Netlify upload.

You can edit `content.js` by hand for a quick fix, but the next import overwrites hand edits, so make the same change in the sheet.
- **Year and theme:** `year` and `theme` fill the page title, the big heading, the header and the regionals heading.
- **Links:** leave a link as `""` until it's ready. Empty links show "Coming soon", and that includes the main Drive folder button. Paste a full `https://` link to make one live.
- **Regionals:** dates are written `"2027-03-01"`. The page adds the weekday and sorts by date, so the order in the file doesn't matter. A host of `"TBA"` or `""` shows "Host church TBA". The list came from mfiglobal.org/events-calendar on Nov 17, 2026.
- **Songs:** titles and links only (no keys, per Allie, Nov 18). A song shows "Links coming soon" until it has `songselect` and/or `youtube`. With no songs at all, the section says "The song list is coming soon."
- **Sermon ideas:**
  - `intro` is the opening topic. `topics` lists the rest, in order, and each one's `bone` is its skeleton spot.
  - Allie may drop the skeleton: an empty `bone` on every topic switches the section to cards. A topic with an empty `bone` alongside skeleton topics shows as a topic button only.
  - In the sheet, this is the optional "Skeleton spot" column on the Inspiration tab (Opening, a bone, or blank).
  - If only some bones have topics, the page names and outlines those bones so nobody taps one that does nothing.
  - The importer sets `sermonNote`, the "Draft sermon ideas" note: it disappears once every Inspiration row is Approved.
- Bible links use `bibleVersion` (currently ESV).
- **Contact email:** `contactEmail` replaces every "Ask a question" link on the page. The address written in `index.html` is only a fallback for when the script can't run.

**After every edit, check for typos** (a missing comma or quote stops the page from loading):

```bash
node --check content.js
```

If a typo slips through anyway, the page shows a "didn't load" message instead of going blank. A mistake inside one section only affects that section.

## Still needed before launch
- Theme statement and vision text (welcome section)
- A link for each Creative item, plus the feedback survey (the guides were linked Nov 19)
- The song list
- Pastoral review of the sermon ideas. They're a Claude draft, carried over from the prototype. The new heart topic and the opening are anchored on Jeremiah 20:9 and Luke 24:32.
- Allie's judgment on the skeleton art at phone size. It's a code drawing; the creative team can redraw it. To swap it, replace the drawing in `skeleton.js` and keep the same tap-area IDs.
- Domain setup, plus Danny's review and the executive team's sign-off
- A check on a real iPhone (Safari) and a VoiceOver pass

## QA, Nov 19, 2026: Inspiration restructure (skeleton optional) and Creative tab
- qa-check ran twice, all pass: Lighthouse 100/100/100 and 99/100/100, CLS 0.
- **Skeleton layout:** all 9 bones open their topic, and "Back" returns to the opening.
- **Cards layout:** with every skeleton spot cleared, there's no figure, the opening card is featured, and all 10 cards show. axe found 0 violations in light and dark, with no sideways scroll at 375px.
- **Mixed:** an extra topic with no spot shows as a 10th topic button and opens correctly, and the bones still work.
- **Short screens:** no overlaps, and headings land on screen.

## QA (Nov 17, 2026, after the new skeleton, the Inspiration and Resources sections, and the MFI rebrand)
Automated (`context/tools/qa-check.mjs`): all passed.
- axe WCAG 2.2 A/AA: 0 violations (light and dark)
- Reflow at 320px, tap targets, and zoom: pass
- Lighthouse mobile: Performance 100, Accessibility 100, Best Practices 100. LCP 1.4 s, CLS 0, page weight 73 KB.
- New skeleton: tapping all 9 areas at 375px opens the right topic. Tapping the heart inside the ribcage opens the heart.
- Selected-bone tint uses `fill-opacity`, not `color-mix()`, so iPhones stuck on iOS 15 show a tint rather than a black box.
- Long one-word topic titles (for example "Wholeheartedness") wrap at 320px instead of scrolling sideways.

Rebrand checks:
- Fonts load from `fonts/` with no outside requests.
- Labels have fixed line heights, so they don't jump when the font arrives.
- A long one-word theme (tested with "Transformation") wraps instead of scrolling sideways at 320px.
- The header's accessible name reads "MFI Regionals 2027".
- The main area stays invisible until the script fills it in, so nothing jumps on slow phones. It shows anyway after 3 seconds, and right away when JavaScript is off.

Short screens (phone landscape, 200% zoom): the Inspiration panel never overlaps the Resources section, and after tapping a bone or "Back" the heading lands on screen.

Laptop and print:
- Mouse-wheel scrolling over the sermon panel keeps scrolling the page (1280×600, 1366×657, 1024×700).
- Focus rings in the panel are never clipped.
- The print version is black on white, and the "Back" button is hidden.
- On short screens (phone landscape, 200% zoom) the header scrolls away instead of staying pinned.

Manual and scripted (Playwright, 375px touch):
- Tapping each of the 9 areas opens the right topic and sets `aria-pressed`. Tapping the heart inside the ribcage opens the heart.
- Keyboard: tab order runs head to toe, Enter opens a topic, and focus moves to its heading. At 1280×600, every verse link and the "Back to the theme" button stay on screen when focused.
- "Back to the theme" lands below the sticky header.
- Broken content: a syntax error shows the "didn't load" message. A missing welcome text, a removed bone, missing verses, an empty song key, an empty host, and a link with stray spaces were each handled without breaking anything else.

Built and tested to WCAG 2.2 AA.

Removed an animated flame flicker. It pushed Total Blocking Time to about 1 second and didn't suit the clean, serious look.
