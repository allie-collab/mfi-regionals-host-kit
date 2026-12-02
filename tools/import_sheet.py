"""Turn the Host Kit content sheet (.xlsx) into content.js.

Usage:  python3 tools/import_sheet.py "path/to/Host Kit Content.xlsx" [--launch]
Needs:  openpyxl  (python3 -m pip install --user openpyxl)

Preview (default): every row that has content is used, whatever its Status.
Launch (--launch): only rows marked Approved are used.
Columns are found by their header text, so columns can be moved. Optional columns can be deleted;
if a required column is missing or renamed, the import stops with a plain message and content.js is
left untouched.
"""
import datetime, json, os, re, sys, tempfile
from pathlib import Path
from openpyxl import load_workbook

OUT = Path(__file__).resolve().parent.parent / "site" / "content.js"
DATE_COLUMNS = {"Start date", "End date"}     # the only columns where a date cell is expected

# Required headers per tab (the import stops if one is missing). Every other column is optional.
REQUIRED = {
    "Welcome": ["Field", "Content"],
    "Regionals": ["Regional", "Start date", "End date"],
    "Inspiration": ["Title"],
    "Songs": ["Song title"],
    "Creative": ["Item"],
    "Guides": ["Item"],
}


def stop(msg):
    sys.exit(f"Import stopped, content.js was not changed.\n{msg}")


flags = [a for a in sys.argv[1:] if a.startswith("--")]
args = [a for a in sys.argv[1:] if not a.startswith("--")]
if [f for f in flags if f != "--launch"] or len(args) != 1:
    sys.exit(__doc__)
LAUNCH = "--launch" in flags
try:
    wb = load_workbook(args[0], data_only=True)        # formulas read as their values
    wb_formulas = load_workbook(args[0])               # kept only to read =HYPERLINK(...) targets
except Exception as e:
    stop(f"Couldn't open {args[0]!r}: {e}")
warnings = []


def text(v):
    """Cell value as clean text. Whole-number floats (Google exports 2027 as 2027.0) lose the .0."""
    if v is None:
        return ""
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


class Row:
    def __init__(self, tab, r, cols, ws, wsf):
        self.tab, self.r, self.cols, self.ws, self.wsf = tab, r, cols, ws, wsf

    def cell(self, header):
        col = self.cols.get(header)
        return self.ws.cell(row=self.r, column=col) if col else None

    def get(self, header):
        c = self.cell(header)
        if c is None:
            return ""
        v = text(c.value)
        if isinstance(v, (datetime.date, datetime.datetime)) and header not in DATE_COLUMNS:
            # Google Sheets turns typed text like "3/16" into a date; keep it as text and flag it.
            v = f"{v.month}/{v.day}/{v.year}"
            warnings.append(f"{self.tab} row {self.r}, \"{header}\": the sheet turned this into the date {v}; "
                            "check it reads the way you meant")
        return v

    def link(self, header):
        """A URL from the cell's hyperlink, a =HYPERLINK() formula, or the cell text if that's a URL."""
        c = self.cell(header)
        if c is None:
            return ""
        if c.hyperlink and (c.hyperlink.target or "").startswith("http"):
            return c.hyperlink.target.strip()
        f = self.wsf.cell(row=self.r, column=self.cols[header]).value
        m = re.match(r'=HYPERLINK\(\s*"([^"]+)"', str(f or ""), re.I)
        if m and m[1].startswith("http"):
            return m[1].strip()
        t = str(text(c.value))
        if "…" in t or t.lower().startswith("(paste"):
            return ""
        m = re.match(r"https?://\S+", t)
        if m:
            if m[0] != t:
                warnings.append(f"{self.tab} row {self.r}: \"{header}\" has words after the link; only the link was used")
            return m[0]
        if t:
            warnings.append(f"{self.tab} row {self.r}: \"{header}\" has text but no link")
        return ""


def find_tab(*names):
    for n in names:
        if n in wb.sheetnames:
            return n
    stop(f"The sheet has no {' or '.join(repr(n) for n in names)} tab.")


def rows(tab, required_key=None):
    """Data rows of a tab, as Row objects. The header row is found by its required headers."""
    ws, wsf = wb[tab], wb_formulas[tab]
    need = REQUIRED[required_key or tab]
    # The header row is the row (of the first 10) with the most required headers.
    best = max(range(1, 11), key=lambda r: sum(1 for c in ws[r] if isinstance(c.value, str) and c.value.strip() in need))
    hr = best
    cols = {str(c.value).strip(): c.column for c in ws[hr] if isinstance(c.value, str) and c.value.strip()}
    missing = [h for h in need if h not in cols]
    if missing:
        stop(f"The {tab} tab is missing {'this column header' if len(missing) == 1 else 'these column headers'}: "
             f"{', '.join(missing)}. It's required; please restore it and import again.")
    out = []
    for r in range(hr + 1, ws.max_row + 1):
        row = Row(tab, r, cols, ws, wsf)
        if LAUNCH and row.get("Status") != "Approved":
            continue
        out.append(row)
    return out


def iso(v, where):
    """A real calendar date as YYYY-MM-DD, from a date cell, 3/1/2027 or 2027-03-01. Anything else warns."""
    if isinstance(v, datetime.datetime):
        v = v.date()
    if isinstance(v, datetime.date):
        return v.isoformat()
    s = str(v or "").strip()
    for fmt in ("%m/%d/%Y", "%Y-%m-%d"):
        try:
            return datetime.datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            pass
    if s:
        warnings.append(f"{where}: couldn't read the date {s!r} (use a date like 3/1/2027); it shows as Dates TBA")
    return ""


# ---- Welcome: one row per field, matched by the Field label ----
welcome = {}
for row in rows(find_tab("Welcome"), "Welcome"):
    field = row.get("Field")
    if field:
        welcome[field] = row.link("Content") if field == "Shared Drive folder link" else row.get("Content")
year = welcome.get("Year", "")
if year and not re.fullmatch(r"\d{4}", str(year)):
    warnings.append(f"Welcome: Year should be four digits, like 2027 (got {year!r})")
body = [welcome.get(f"Vision paragraph {i}", "") for i in (1, 2, 3)]

# ---- Regionals ----
regionals = []
for row in rows(find_tab("Regionals"), "Regionals"):
    name = row.get("Regional")
    if not name:
        continue
    start, end = iso(row.get("Start date"), name), iso(row.get("End date"), name)
    if start and end and end < start:
        warnings.append(f"{name}: the end date is before the start date; only the start date shows")
        end = ""
    regionals.append({"name": name, "start": start, "end": end, "host": row.get("Host church") or "TBA"})

# ---- Inspiration: one row per sermon idea, shown as cards. The old (hidden) "Skeleton spot" column still
# honors Opening = a featured topic shown first; bone names are ignored (skeleton retired Nov 30, 2026). ----
intro, topics, statuses = None, [], []
TOPIC_FIELDS = ["Skeleton spot (optional)", "Topic", "Small label above the title", "One-line lead",
                "Sermon idea 1: title", "Sermon idea 1: description", "Sermon idea 2: title", "Sermon idea 2: description",
                "Key verse 1", "Key verse 2", "Key verse 3"]
for row in rows(find_tab("Inspiration"), "Inspiration"):
    spot = row.get("Skeleton spot (optional)") or row.get("Topic")
    title = row.get("Title")
    if not title:
        if any(row.get(h) for h in TOPIC_FIELDS):
            warnings.append(f"Inspiration row {row.r}: has content but no Title, so it was skipped")
        continue
    statuses.append(row.get("Status"))
    label = row.get("Small label above the title")
    entry = {"label": "" if label == "(the topic name)" else label, "title": title, "lead": row.get("One-line lead"),
             "ideas": [[row.get(f"Sermon idea {i}: title"), row.get(f"Sermon idea {i}: description")] for i in (1, 2)
                       if row.get(f"Sermon idea {i}: title")],
             "verses": [row.get(f"Key verse {i}") for i in (1, 2, 3) if row.get(f"Key verse {i}")]}
    bone = re.sub(r"[^a-z]", "", str(spot).lower())
    if bone == "opening":
        if intro:
            warnings.append(f"Inspiration: more than one Opening row; \"{title}\" is listed as a regular topic")
            topics.append({"bone": "", **entry})
        else:
            intro = entry
        continue
    # The skeleton was retired on Nov 30, 2026: every topic shows as a card, whatever is in the old column.
    topics.append({"bone": "", **entry})

# ---- Songs: titles and links only (Allie dropped keys on Nov 18, 2026) ----
songs = []
for row in rows(find_tab("Songs"), "Songs"):
    title = row.get("Song title")
    if not title or title.lower().startswith("example"):
        continue
    songs.append({"title": title, "artist": row.get("Artist"),
                  "songselect": row.link("SongSelect link"), "youtube": row.link("YouTube link")})


def link_items(tab, key):
    out = []
    for row in rows(tab, key):
        title = row.get("Item")
        if not title:
            continue
        note_col = next((h for h in row.cols if h.startswith("Short description")), None)
        out.append({"title": title, "note": row.get(note_col) if note_col else "", "url": row.link("Google Drive link")})
    return out


creative = link_items(find_tab("Creative", "Media"), "Creative")
guides = link_items(find_tab("Guides"), "Guides")

all_approved = bool(statuses) and all(s == "Approved" for s in statuses)
kit = {
    "year": int(year) if re.fullmatch(r"\d{4}", str(year)) else year,
    "theme": welcome.get("Theme name", ""),
    "contactEmail": welcome.get("Contact email", ""),
    "driveFolder": welcome.get("Shared Drive folder link", ""),
    "welcome": {"lead": welcome.get("Vision lead", ""), "body": [p for p in body if p],
                "themeVerse": {"text": welcome.get("Theme verse text", ""), "ref": welcome.get("Theme verse reference", "")}},
    "regionals": regionals,
    "sermonNote": "" if (all_approved or not (topics or intro)) else "Draft sermon ideas. Pastoral review in progress.",
    "bibleVersion": welcome.get("Bible version for links", "") or "ESV",
    "intro": intro,
    "topics": topics,
    "songs": songs,
    "creative": creative,
    "guides": guides,
}

# Anything the page needs that came out empty (most likely with --launch, before rows are Approved).
for field in ("Theme name", "Year", "Vision lead", "Theme verse text", "Theme verse reference", "Contact email"):
    if not welcome.get(field):
        warnings.append(f"Welcome: \"{field}\" is empty" + (" or not Approved" if LAUNCH else ""))
for name, items in (("Regionals", regionals), ("Inspiration", topics or ([intro] if intro else [])), ("Songs", songs),
                    ("Creative", creative), ("Guides", guides)):
    if not items:
        warnings.append(f"{name}: nothing to show" + (" (no Approved rows)" if LAUNCH else "") + "; the page says it's coming soon")

stamp = datetime.datetime.now().strftime("%b %d, %Y %I:%M %p").replace(" 0", " ")
js = ("// Generated from the Host Kit content sheet by tools/import_sheet.py on " + stamp +
      (" (launch: Approved rows only).\n" if LAUNCH else " (preview: every row with content).\n") +
      "// To change content, edit the sheet and re-import. Quick one-off fixes here are fine but will be\n"
      "// overwritten by the next import. Check for typos with:  node --check content.js\n\n"
      "window.KIT = " + json.dumps(kit, ensure_ascii=False, indent=2).replace("</", "<\\/") + ";\n")
# Write to a temporary file first, so a crash can never leave a half-written content.js.
fd, tmp = tempfile.mkstemp(dir=OUT.parent, prefix=".content-", suffix=".js")
with os.fdopen(fd, "w", encoding="utf-8") as f:
    f.write(js)
os.chmod(tmp, 0o644)          # mkstemp makes it private; the web server needs to read it
os.replace(tmp, OUT)

print(f"Wrote {OUT.name}: {len(regionals)} regionals, {len(topics)} topics"
      f"{' + opening' if intro else ''}, {len(songs)} songs, {len(creative)} creative, {len(guides)} guides"
      + (" [LAUNCH]" if LAUNCH else " [PREVIEW]"))
for w in dict.fromkeys(warnings):          # same order, each warning once
    print("WARNING:", w)
