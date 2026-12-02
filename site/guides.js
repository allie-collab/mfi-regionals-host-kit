// Branded pop-ups for the Theme and Vision Guide and the sample schedules (content in kit-data.js).
// Any link to "#guide-theme", "#guide-schedule-2" or "#guide-schedule-3" opens the matching pop-up,
// and opening the page with one of those in the address opens it straight away.
(function () {
  const G = window.KIT_GUIDES;
  if (!G || !window.HTMLDialogElement) return;
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    kids.forEach(k => { if (k != null && k !== "") n.append(k); });
    return n;
  };

  const dlg = el("dialog", "guide");
  dlg.setAttribute("aria-labelledby", "guide-title");
  const close = el("button", "guide-close", el("span", "visually-hidden", "Close"));
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  const body = el("div", "guide-body");
  const tools = el("div", "guide-tools");
  dlg.append(close, body, tools);
  document.body.append(dlg);
  close.addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("guide-open");
    if (/^#guide-/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  });

  const printBtn = () => { const b = el("button", "btn", "Print or save as PDF"); b.type = "button"; b.addEventListener("click", () => window.print()); return b; };

  function theme() {
    const t = G.theme;
    body.replaceChildren(
      el("div", "guide-banner"),
      el("p", "eyebrow", t.label),
      Object.assign(el("h2", "guide-title", t.title), { id: "guide-title" }),
      el("p", "guide-lead", t.lead)
    );
    t.sections.forEach((s, i) => {
      const sec = el("section", "guide-sec", el("span", "guide-num", String(i + 1).padStart(2, "0")), el("h3", "", s.h));
      (s.p || []).forEach(p => sec.append(el("p", "", p)));
      if (s.quote) sec.append(el("blockquote", "guide-quote", el("p", "", `“${s.quote.text}”`), el("cite", "", s.quote.ref)));
      if (s.cards) sec.append(el("div", "guide-cards", ...s.cards.map(([h, p, ref]) => el("div", "guide-card", el("strong", "", h), el("p", "", p), el("span", "", ref)))));
      if (s.list) sec.append(el("ul", "guide-list", ...s.list.map(x => el("li", "", x))));
      body.append(sec);
    });
    tools.replaceChildren(printBtn(), Object.assign(el("a", "btn primary", "Preview the host checklist"), { href: "checklist.html" }));
  }

  function schedule(len) {
    const S = G.schedules, days = len === 3 ? S.threeDay : S.twoDay;
    const other = len === 3 ? 2 : 3;
    const swap = el("div", "guide-swap");
    [2, 3].forEach(n => {
      const b = el("button", "chip", `${n}-day`);
      b.type = "button";
      b.setAttribute("aria-pressed", String(n === len));
      b.addEventListener("click", () => { if (n !== len) open(`schedule-${n}`); });
      swap.append(b);
    });
    body.replaceChildren(
      el("div", "guide-banner"),
      el("p", "eyebrow", "MFI Regionals 2027 · Sample Schedule"),
      Object.assign(el("h2", "guide-title", `Your ${len === 3 ? "three" : "two"}-day regional`), { id: "guide-title" }),
      el("p", "guide-lead", S.pillarsLead),
      el("div", "guide-cards pillars", ...(S.pillars || []).map(([h, p]) => el("div", "guide-card", el("strong", "", h), el("p", "", p)))),
      el("p", "guide-sub", S.human),
      el("p", "guide-sub", S.intro),
      swap
    );
    days.forEach(k => {
      const d = S.days[k];
      const rows = d.rows.map(([time, what, detail]) => el("li", "",
        el("span", "sch-time", time),
        el("span", "sch-what", el("strong", "", what), detail ? el("span", "", detail) : "")));
      body.append(el("section", "guide-sec sch-day",
        el("h3", "", d.title, el("span", "sch-sub", d.sub)),
        el("ol", "sch", ...rows)));
    });
    if (S.ideas && S.ideas.length) body.append(el("section", "guide-sec", el("h3", "", "More ideas to consider"), el("ul", "guide-list", ...S.ideas.map(x => el("li", "", x)))));
    body.append(el("p", "guide-note", `Running a different length? `, (() => {
      const b = el("button", "linklike", `See the ${other}-day schedule`); b.type = "button";
      b.addEventListener("click", () => open(`schedule-${other}`)); return b; })()));
    tools.replaceChildren(printBtn(), Object.assign(el("a", "btn primary", "See sermon ideas"), { href: "#messages" }));
  }

  function open(which) {
    if (which === "theme") theme();
    else if (which === "schedule-2") schedule(2);
    else if (which === "schedule-3") schedule(3);
    else return false;
    dlg.classList.toggle("is-schedule", which !== "theme");
    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add("guide-open");
    dlg.scrollTop = 0;
    body.scrollTop = 0;
    const want = `#guide-${which}`;
    if (location.hash !== want) history.replaceState(null, "", want);
    close.focus();
    return true;
  }

  // A link inside a pop-up to another part of the page closes the pop-up first.
  dlg.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]:not([href^="#guide-"])');
    if (!a) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    dlg.close();
    history.replaceState(null, "", a.getAttribute("href"));
    requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
  });
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#guide-"]');
    if (!a) return;
    if (open(a.getAttribute("href").slice(7))) e.preventDefault();
  });
  const m = /^#guide-(.+)$/.exec(location.hash);
  if (m) open(m[1]);
})();
