(function () {
  const $ = id => document.getElementById(id);
  const K = window.KIT;
  const reveal = () => $("main").classList.remove("js-wait");
  if (!K || typeof K !== "object") {
    $("load-error").hidden = false;
    reveal();
    console.error("Host Kit: content.js didn't load. Run `node --check content.js` to find the typo.");
    return;
  }

  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "class") n.className = v; else n.setAttribute(k, v);
    }
    for (const kid of kids) if (kid != null && kid !== "") n.append(kid);
    return n;
  }
  const list = v => Array.isArray(v) ? v : (v ? [v] : []);
  const safeUrl = u => { const s = String(u || "").trim(); return /^https?:\/\//i.test(s) ? s : ""; };
  const newTab = what => el("span", { class: "visually-hidden" }, ` ${what} (opens in a new tab)`);

  // One bad entry in content.js only breaks its own section, not the whole page.
  function section(name, build) {
    try { build(); } catch (err) {
      console.error(`Host Kit: the ${name} section didn't load. Check content.js.`, err);
      const target = $(name);
      if (target) target.append(el("p", { class: "load-error" }, `This section didn't load. Please check back soon.`));
    }
  }

  // The sticky header's real height drives scroll-padding so focused items never hide under it.
  const header = document.querySelector(".top");
  const setHead = () => document.documentElement.style.setProperty("--head-h", `${header.offsetHeight}px`);
  setHead();
  if ("ResizeObserver" in window) new ResizeObserver(setHead).observe(header);

  section("top", () => {
    const year = K.year || "", theme = K.theme || "Host Kit";
    document.title = `MFI Regionals ${year} Host Kit: ${theme}`.replace(/\s+/g, " ");
    $("mark-year").textContent = year;
    $("hero-eyebrow").textContent = `MFI Regionals ${year} · Host Kit`;
    $("hero-title").textContent = theme;
    $("foot-name").textContent = `MFI Regionals ${year} Host Kit`;
    $("regionals-title").textContent = `${year} Regionals`.trim();

    const email = String(K.contactEmail || "").trim();
    if (email) {
      const mailto = `mailto:${email}?subject=${encodeURIComponent(`MFI Regionals ${year} question`)}`;
      document.querySelectorAll('a[href^="mailto:"]:not([data-keep-mail])').forEach(a => a.setAttribute("href", mailto));
    }

    const w = K.welcome || {};
    $("welcome-lead").textContent = w.lead || "";
    list(w.body).forEach(p => $("welcome-body").append(el("p", {}, p)));
    if (w.themeVerse && w.themeVerse.text) {
      $("verse-text").textContent = `“${w.themeVerse.text}”`;
      $("verse-ref").textContent = w.themeVerse.ref || "";
      $("theme-verse").hidden = false;
    }

    const drive = safeUrl(K.driveFolder);
    // Removed from the page (Dec 2026); only shows if the slot is added back.
    if ($("drive-slot")) $("drive-slot").replaceWith(drive
      ? el("a", { class: "btn primary", href: drive, target: "_blank", rel: "noopener" }, "Open the shared Drive folder", newTab(""))
      : el("span", { class: "btn soon" }, "Shared Drive folder: coming soon"));
  });

  // Dates are "YYYY-MM-DD"; parsed as local dates so the weekday never shifts by time zone.
  function parseDate(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim());
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    // Reject impossible dates (2027-13-45 would otherwise roll over into a real-looking one).
    return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
  }
  function dateRange(start, end) {
    if (!start) return "Dates TBA";
    if (end && end < start) end = null;     // an end before the start is a typo; show the start date only
    const wd = d => d.toLocaleDateString("en-US", { weekday: "short" });
    const md = d => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
    if (!end || +end === +start) return `${wd(start)}, ${md(start)}`;
    if (start.getMonth() === end.getMonth()) {
      return `${wd(start)}–${wd(end)}, ${start.toLocaleDateString("en-US", { month: "long" })} ${start.getDate()}–${end.getDate()}`;
    }
    return `${wd(start)}, ${md(start)} – ${wd(end)}, ${md(end)}`;
  }

  section("regionals", () => {
    if (!list(K.regionals).length) $("regional-list").replaceWith(el("p", { class: "empty-note" }, "Regional dates are coming soon."));
    list(K.regionals)
      .map(r => {
        const s = parseDate(r.start), e = parseDate(r.end);
        if (!s && r.start) console.warn(`Host Kit: "${r.name}" start date should look like 2027-03-01.`);
        if (!e && r.end) console.warn(`Host Kit: "${r.name}" end date should look like 2027-03-02.`);
        return { ...r, s, e };
      })
      .sort((a, b) => (a.s ? +a.s : Infinity) - (b.s ? +b.s : Infinity))
      .forEach(r => {
        const host = String(r.host || "").trim();
        const when = el("p", { class: "when" }, r.s ? el("time", { datetime: String(r.start).trim() }, dateRange(r.s, r.e)) : "Dates TBA");
        $("regional-list").append(el("li", {}, when, el("h3", {}, r.name || "Regional"),
          el("p", { class: "host" }, !host || host.toUpperCase() === "TBA" ? "Host church TBA" : host)));
      });
  });

  // Removed from this page; the section only builds if its markup is present.
  if ($("song-list")) section("songs", () => {
    if (!list(K.songs).length) $("song-list").replaceWith(el("p", { class: "empty-note" }, "The song list is coming soon."));
    list(K.songs).forEach(s => {
      const title = s.title || "Song";
      const links = el("div", { class: "song-links" });
      if (safeUrl(s.songselect)) links.append(el("a", { href: safeUrl(s.songselect), target: "_blank", rel: "noopener" }, "SongSelect", newTab(`for ${title}`)));
      if (safeUrl(s.youtube)) links.append(el("a", { href: safeUrl(s.youtube), target: "_blank", rel: "noopener" }, "YouTube", newTab(`for ${title}`)));
      if (!links.children.length) links.append(el("span", { class: "soon" }, "Links coming soon"));
      $("song-list").append(el("li", {},
        el("span", { class: "title" }, title),
        el("span", { class: "artist" }, s.artist || ""),
        links));
    });
  });

  // Links inside the kit (a pop-up like "#guide-theme" or a page like "checklist.html") open in place.
  const kitUrl = u => { const s = String(u || "").trim(); return /^(#[a-z0-9-]+|[a-z0-9-]+\.html)$/i.test(s) ? s : ""; };
  function linkCards(items, target) {
    if (!list(items).length) target.replaceWith(el("p", { class: "empty-note" }, "Coming soon."));
    list(items).forEach(item => {
      const inKit = kitUrl(item.url), url = inKit || safeUrl(item.url), title = item.title || "Resource";
      const inner = [el("strong", {}, title), el("span", {}, item.note || ""),
        el("span", { class: "tag" }, url ? (item.action || (inKit ? "Open" : "Open in Drive")) : "Coming soon")];
      const box = inKit ? el("a", { href: inKit }, ...inner)
                : url ? el("a", { href: url, target: "_blank", rel: "noopener" }, ...inner, newTab(""))
                      : el("div", { class: "soon" }, ...inner);
      target.append(el("li", {}, box));
    });
  }
  section("creative", () => linkCards(K.creative || K.media, $("creative-list")));
  section("guides", () => linkCards(K.guides, $("guide-list")));

  // Removed from this page; the section only builds if its markup is present.
  if ($("skeleton")) section("inspiration", () => {
    const BONE_NAMES = { skull: "Skull", shoulders: "Shoulders", heart: "Heart", ribs: "Ribs", spine: "Spine",
      hands: "Hands", hip: "Hip", knees: "Knees", feet: "Feet" };
    // Each topic's id is its skeleton spot if it has one, otherwise its position in the list.
    const topics = list(K.topics).filter(t => t && t.title).map((t, i) => {
      const bone = BONE_NAMES[t.bone] ? t.bone : "";
      return { ...t, bone, id: bone || `topic-${i + 1}`, name: bone ? BONE_NAMES[bone] : "" };
    });
    const byId = Object.fromEntries(topics.map(t => [t.id, t]));
    const intro = K.intro || null;
    const verseUrl = ref => `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=${encodeURIComponent(K.bibleVersion || "ESV")}`;

    if (K.sermonNote && (topics.length || intro)) { $("sermon-note").textContent = K.sermonNote; $("sermon-note").hidden = false; }

    // Fills a panel or card with a topic's label, title, lead, sermon ideas and verse links.
    function fillTopic(box, c, eyebrow, headingProps) {
      const h = el("h3", headingProps || {}, c.title || "");
      box.replaceChildren(eyebrow ? el("p", { class: "eyebrow" }, eyebrow) : "", h, c.lead ? el("p", {}, c.lead) : "");
      const ideas = list(c.ideas), verses = list(c.verses);
      if (ideas.length) box.append(el("h4", {}, "Sermon ideas"),
        el("ul", { class: "ideas" }, ...ideas.map(it => {
          const [t, d] = Array.isArray(it) ? it : [String(it), ""];
          return el("li", {}, el("strong", {}, t || ""), el("span", {}, d || ""));
        })));
      if (verses.length) box.append(el("h4", {}, "Key verses"),
        el("ul", { class: "verses" }, ...verses.map(v => el("li", {},
          el("a", { href: verseUrl(v), target: "_blank", rel: "noopener" }, v, el("span", { class: "visually-hidden" }, " on Bible Gateway (opens in a new tab)"))))));
      return h;
    }

    // No topic has a skeleton spot: show the opening and every topic as cards instead of the skeleton.
    if (!topics.some(t => t.bone)) {
      document.querySelector("#inspiration .section-lead").textContent = "Sermon ideas and key verses to build your regional around.";
      const grid = el("div", { class: "topic-grid" });
      if (intro) {
        const featured = el("article", { class: "panel topic-card featured" });
        fillTopic(featured, intro, intro.label || intro.eyebrow);
        grid.append(featured);
      }
      topics.forEach(t => {
        const card = el("article", { class: "panel topic-card" });
        fillTopic(card, t, t.label);
        grid.append(card);
      });
      if (!grid.children.length) grid.append(el("p", { class: "empty-note" }, "Sermon ideas are coming soon."));
      document.querySelector("#inspiration .anatomy").replaceWith(grid);
      return;
    }

    const svg = $("skeleton"), panel = $("panel"), chips = $("chips"), status = $("sermon-status");
    const side = panel.parentElement;
    const onSkeleton = {};
    topics.filter(t => t.bone).forEach(t => { onSkeleton[t.bone] = { name: t.name, title: t.title }; });
    window.drawSkeleton(svg, onSkeleton);

    // When only some spots have topics, name them and outline them so nobody taps a bone that does nothing.
    let howTo = "Tap the heart or any bone to see sermon ideas and key verses, or use the topic buttons.";
    const used = Object.keys(BONE_NAMES).filter(b => onSkeleton[b]).map(b => BONE_NAMES[b].toLowerCase());
    if (used.length < Object.keys(BONE_NAMES).length) {
      const listed = used.length > 1 ? `${used.slice(0, -1).join(", ")} or ${used[used.length - 1]}` : used[0];
      howTo = `Tap the outlined ${listed} on the skeleton to see sermon ideas and key verses, or use the topic buttons.`;
      svg.classList.add("partial");
      svg.setAttribute("aria-label", `Skeleton with a burning heart. The outlined ${listed} ${used.length === 1 ? "opens" : "open"} sermon ideas.`);
    }
    document.querySelector("#inspiration .section-lead").textContent = howTo;

    const topicName = id => [byId[id].name, byId[id].title].filter(Boolean).join(": ");
    topics.forEach(t => chips.append(el("button", { type: "button", class: "chip", "data-id": t.id, "aria-pressed": "false" }, t.name || t.title)));

    function render(id, moveFocus) {
      const c = (id && byId[id]) || intro || { title: K.theme || "Sermon ideas", lead: "Choose a topic to see its sermon ideas and key verses." };
      const eyebrow = id ? (c.label || c.name) : (c.label || c.eyebrow);
      const h = fillTopic(panel, c, eyebrow, { tabindex: "-1" });
      if (id) {
        const back = el("button", { type: "button", class: "chip back" }, "Back to the theme");
        back.addEventListener("click", () => render(null, true));
        panel.append(back);
      }
      svg.querySelectorAll(".hit").forEach(g => {
        const on = g.dataset.id === id;
        g.classList.toggle("is-active", on);
        g.setAttribute("aria-pressed", String(on));
      });
      chips.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
      if (side.scrollHeight > side.clientHeight) side.scrollTop = 0;

      if (moveFocus) {
        status.textContent = "";
        h.focus({ preventScroll: true });
        // On short screens the header isn't pinned and may be scrolled away, so clamp to 0.
        const top = panel.getBoundingClientRect().top;
        const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
        if (top < headerBottom || top > window.innerHeight * 0.6) {
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
      }
    }

    svg.addEventListener("click", e => { const g = e.target.closest(".hit"); if (g) render(g.dataset.id, true); });
    svg.addEventListener("keydown", e => {
      const g = e.target.closest(".hit");
      if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); render(g.dataset.id, true); }
    });
    // Topic buttons keep focus where it is, so the change is announced through the status line.
    chips.addEventListener("click", e => {
      const b = e.target.closest(".chip");
      if (!b) return;
      render(b.dataset.id, false);
      status.textContent = "";
      setTimeout(() => { status.textContent = `Showing ${topicName(b.dataset.id)}`; }, 50);
    });
    render(null, false);
  });
  reveal();
})();
