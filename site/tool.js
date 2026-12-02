// Host checklist and volunteer guide builder (checklist.html and volunteer.html).
// Each host creates one for their regional. The full version is private to whoever has its edit
// link; a short summary (name, regional, progress) shows in the public log for every regional.
// Data is saved in Firebase (project mfi-glc-2026); see the mfi-regionals-2027-firebase folder.
(function () {
  const DB = "https://mfi-glc-2026-default-rtdb.firebaseio.com/hostKit";
  const K = window.KIT || {}, G = window.KIT_GUIDES || {};
  const KIND = document.body.dataset.kind; // "checklist" or "volunteer"
  const IS_CL = KIND === "checklist";
  const WORD = IS_CL ? "checklist" : "volunteer guide";
  const $ = id => document.getElementById(id);
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    kids.forEach(k => { if (k != null && k !== "") n.append(k); });
    return n;
  };
  const input = (cls, value, ph, label, type) => {
    const i = el(type === "area" ? "textarea" : "input", cls);
    if (type !== "area") i.type = type || "text";
    i.value = value == null ? "" : value;
    if (ph) i.placeholder = ph;
    if (label) i.setAttribute("aria-label", label);
    return i;
  };
  const btn = (cls, text, onClick) => { const b = el("button", cls, text); b.type = "button"; b.addEventListener("click", onClick); return b; };

  // ---------- Regionals from content.js ----------
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const REGIONS = (K.regionals || []).map(r => ({ ...r, s: parse(r.start), e: parse(r.end) })).sort((a, b) => (a.s || 0) - (b.s || 0));
  const when = r => {
    if (!r || !r.s) return "Dates TBA";
    const md = d => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return r.e && +r.e !== +r.s ? (r.s.getMonth() === r.e.getMonth() ? `${md(r.s)}–${r.e.getDate()}` : `${md(r.s)} – ${md(r.e)}`) : md(r.s);
  };
  const regionOf = name => REGIONS.find(r => r.name === name);

  // ---------- Storage ----------
  const rand = n => { const a = new Uint8Array(n), c = "abcdefghijkmnopqrstuvwxyz23456789"; crypto.getRandomValues(a); return Array.from(a, x => c[x % c.length]).join(""); };
  const TS = { ".sv": "timestamp" };
  async function req(path, method, body) {
    const r = await fetch(`${DB}/${path}.json`, { method: method || "GET", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error(`Save failed (${r.status})`);
    return r.json();
  }
  const saveAll = (rec, doc) => req("", "PATCH", {
    [`proof/${rec.id}`]: { k: rec.key, t: TS },
    [`lists/${rec.id}`]: { kind: KIND, name: rec.name, region: rec.region, createdAt: rec.createdAt, updatedAt: TS, ...summary(doc) },
    [`docs/${rec.key}`]: { id: rec.id, ...doc }
  });
  const store = {
    get: id => { try { return localStorage.getItem(`hostkit:${id}`); } catch (e) { return null; } },
    set: (id, key) => { try { localStorage.setItem(`hostkit:${id}`, key); } catch (e) { /* private mode: the link still works */ } }
  };

  // ---------- Starting documents and their public summaries ----------
  function freshDoc() {
    if (IS_CL) return { phases: (G.checklist || []).map(p => ({ key: p.key, items: p.tasks.map(t => ({ t, d: false, w: "" })) })) };
    const V = G.volunteer || {};
    return {
      lead: "", cell: "",
      stations: (V.stations || []).map(([name, what, win]) => ({ on: true, name, what, win, count: "", lead: "" })),
      basics: Object.fromEntries((V.basics || []).map(([k]) => [k, ""])),
      texts: (V.texts || []).map(([w, t]) => ({ w, t })),
      notes: ""
    };
  }
  const arr = v => Array.isArray(v) ? v : (v && typeof v === "object" ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []);
  function normalize(doc) {
    if (IS_CL) {
      const byKey = Object.fromEntries(arr(doc.phases).map(p => [p.key, arr(p.items).filter(x => x && typeof x.t === "string")]));
      return { phases: (G.checklist || []).map(p => ({ key: p.key, items: byKey[p.key] || [] })) };
    }
    const f = freshDoc();
    return { lead: doc.lead || "", cell: doc.cell || "", stations: arr(doc.stations), basics: { ...f.basics, ...(doc.basics || {}) },
      texts: arr(doc.texts).length ? arr(doc.texts) : f.texts, notes: doc.notes || "" };
  }
  function summary(doc) {
    if (IS_CL) {
      let done = 0, total = 0;
      const phases = {};
      doc.phases.forEach(p => { const d = p.items.filter(x => x.d).length; phases[p.key] = [d, p.items.length]; done += d; total += p.items.length; });
      return { done, total, phases };
    }
    const on = doc.stations.filter(s => s.on);
    const filled = [doc.lead, ...Object.values(doc.basics)].filter(v => String(v || "").trim()).length + on.filter(s => String(s.lead || "").trim()).length;
    const total = 1 + Object.keys(doc.basics).length + on.length;
    return { done: filled, total, stations: on.length, leads: on.filter(s => String(s.lead || "").trim()).length };
  }
  const pct = s => s && s.total ? Math.round((s.done / s.total) * 100) : 0;
  const ago = t => {
    if (!t) return "";
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return "just now"; if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h} hr ago`;
    const d = Math.round(h / 24); return d < 30 ? `${d} day${d > 1 ? "s" : ""} ago` : new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // ---------- Start form ----------
  const start = $("start"), work = $("work"), logBox = $("log");
  const regionSelect = $("f-region");
  REGIONS.forEach(r => regionSelect.append(Object.assign(el("option", "", `${r.name} · ${when(r)}`), { value: r.name })));
  $("start-form").addEventListener("submit", async e => {
    e.preventDefault();
    const name = $("f-name").value.trim(), region = regionSelect.value;
    const msg = $("start-msg");
    if (!name || !region) { msg.textContent = "Please add your name and choose your regional."; return; }
    const go = $("f-go");
    go.disabled = true; msg.textContent = `Creating your ${WORD}…`;
    try {
      const rec = { id: rand(12), key: rand(32), name: name.slice(0, 80), region, createdAt: Date.now() };
      await req(`secrets/${rec.id}`, "PUT", rec.key);
      await saveAll(rec, freshDoc());
      store.set(rec.id, rec.key);
      location.href = `${location.pathname}?id=${rec.id}&new=1#k=${rec.key}`;
    } catch (err) {
      console.error(err);
      msg.textContent = "Sorry, that didn't save. Check your connection and try again.";
      go.disabled = false;
    }
  });

  // ---------- Log of every regional ----------
  let LIST = {};
  async function loadLog() {
    try { LIST = (await req("lists")) || {}; } catch (e) { LIST = {}; $("log-msg").textContent = "The log couldn't load right now. Refresh to try again."; }
    renderLog();
  }
  function bar(p) { const b = el("span", "bar"); const f = el("i"); f.style.width = `${p}%`; b.append(f); return b; }
  function renderLog() {
    const mine = Object.entries(LIST).filter(([, v]) => v && v.kind === KIND);
    const started = new Set(mine.map(([, v]) => v.region));
    $("log-count").textContent = `${REGIONS.filter(r => started.has(r.name)).length} of ${REGIONS.length} regionals have started a ${WORD}`;
    const ul = $("log-list");
    ul.replaceChildren();
    REGIONS.forEach(r => {
      const entries = mine.filter(([, v]) => v.region === r.name).sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));
      const li = el("li", entries.length ? "" : "is-empty", el("div", "log-region", el("span", "log-when", when(r)), el("strong", "", r.name)));
      li.firstChild.style.gridRow = `1 / span ${Math.max(1, entries.length)}`;
      if (!entries.length) li.append(el("span", "log-none", "Not started yet"));
      entries.forEach(([id, v]) => {
        const p = pct(v);
        const a = el("a", "log-entry", el("span", "log-who", v.name), bar(p), el("span", "log-pct", `${p}%`), el("span", "log-ago", ago(v.updatedAt)));
        a.href = `?id=${encodeURIComponent(id)}`;
        if (IS_CL) { li.append(a); return; }
        // Volunteer guides: anyone can reset one so the regional can start over (asks to confirm first).
        let armed = null;
        const reset = btn("log-reset", "Reset", async () => {
          if (!armed) {
            reset.textContent = "Confirm reset"; reset.classList.add("is-armed");
            armed = setTimeout(() => { armed = null; reset.textContent = "Reset"; reset.classList.remove("is-armed"); }, 4000);
            return;
          }
          clearTimeout(armed); reset.disabled = true; reset.textContent = "Resetting…";
          try {
            await req("", "PATCH", { [`lists/${id}`]: null, [`secrets/${id}`]: null });
            delete LIST[id];
            if (ID === id) { location.href = location.pathname; return; }
            renderLog();
          } catch (e) { reset.disabled = false; armed = null; reset.textContent = "Couldn't reset"; reset.classList.remove("is-armed"); }
        });
        reset.setAttribute("aria-label", `Reset ${v.name}'s volunteer guide for ${r.name}`);
        li.append(el("div", "log-row", a, reset));
      });
      ul.append(li);
    });
  }

  // ---------- Editor / viewer ----------
  const params = new URLSearchParams(location.search);
  const ID = params.get("id");
  const hashKey = (/[#&]k=([a-z0-9]+)/.exec(location.hash) || [])[1];
  if (IS_CL && G.checklistComingSoon) { comingSoon(); return; }
  if (ID) open(ID); else { start.hidden = false; }
  loadLog();

  // Preview of the four-month plan behind a "Coming soon" overlay (see checklistComingSoon in kit-data.js).
  function comingSoon() {
    logBox.hidden = true;
    const plan = el("div", "soon-plan");
    (G.checklist || []).forEach(P => plan.append(el("section", "phase",
      el("div", "phase-head", el("h3", "", P.title), el("span", "phase-count", `${P.tasks.length} tasks`)),
      el("ul", "soon-tasks", ...P.tasks.map(t => el("li", "", t))))));
    const over = el("div", "soon-over", el("p", "soon-stamp big", "Coming soon"),
      el("p", "soon-text", "The host checklist and timeline is almost ready. Soon you'll be able to build your regional's plan here and track it alongside every other regional."),
      Object.assign(el("a", "btn", "Back to the host kit"), { href: "index.html#resources" }));
    work.hidden = false;
    work.replaceChildren(el("div", "soon-wrap", plan, over));
  }

  async function open(id) {
    work.hidden = false;
    work.replaceChildren(el("p", "loading", "Loading…"));
    let pub;
    try { pub = await req(`lists/${encodeURIComponent(id)}`); } catch (e) { pub = null; }
    if (!pub || pub.kind !== KIND) {
      work.replaceChildren(el("p", "load-error", `We couldn't find that ${WORD}. It may have been mistyped.`), Object.assign(el("a", "btn", `Start a new ${WORD}`), { href: location.pathname }));
      start.hidden = false;
      return;
    }
    const key = hashKey || store.get(id);
    let doc = null;
    if (key) {
      try { doc = await req(`docs/${key}`); } catch (e) { doc = null; }
      if (doc && doc.id === id) { store.set(id, key); if (hashKey) history.replaceState(null, "", `${location.pathname}?id=${id}`); }
      else doc = null;
    }
    const rec = { id, key, name: pub.name, region: pub.region, createdAt: pub.createdAt };
    if (doc) edit(rec, normalize(doc), params.get("new") === "1");
    else view(rec, pub);
  }

  function header(rec, sumObj, editable) {
    const r = regionOf(rec.region);
    const p = pct(sumObj);
    const ring = el("div", "ring");
    ring.style.setProperty("--p", p);
    ring.append(el("strong", "", `${p}%`), el("span", "", IS_CL ? "done" : "filled in"));
    const head = el("div", "work-head",
      el("div", "work-id",
        el("p", "eyebrow", IS_CL ? "Host checklist" : "Volunteer guide"),
        el("h2", "", rec.region),
        el("p", "work-meta", `${when(r)}${r && r.host && r.host !== "TBA" ? ` · ${r.host}` : ""}`),
        el("p", "work-owner", `${IS_CL ? "Host" : "Created by"}: `, el("strong", "", rec.name))),
      ring);
    head.update = s => { const q = pct(s); ring.style.setProperty("--p", q); ring.firstChild.textContent = `${q}%`; };
    if (!editable) head.append(el("p", "work-readonly", `This is ${rec.name}'s ${WORD}. Only they can edit it, using their private link.`));
    return head;
  }

  function view(rec, pub) {
    start.hidden = false;
    const box = el("div", "work-card");
    box.append(header(rec, pub, false));
    if (IS_CL) {
      const ph = el("ul", "phase-sum");
      (G.checklist || []).forEach(p => {
        const [d, t] = (pub.phases && pub.phases[p.key]) || [0, 0];
        ph.append(el("li", "", el("span", "", p.title), bar(t ? Math.round(d / t * 100) : 0), el("span", "phase-n", `${d}/${t}`)));
      });
      box.append(ph);
    } else {
      box.append(el("ul", "phase-sum",
        el("li", "", el("span", "", "Stations"), el("span", "phase-n", String(pub.stations || 0))),
        el("li", "", el("span", "", "Team leads named"), el("span", "phase-n", `${pub.leads || 0}/${pub.stations || 0}`))));
    }
    box.append(el("p", "work-updated", `Last updated ${ago(pub.updatedAt)}`));
    work.replaceChildren(box);
  }

  function edit(rec, doc, isNew) {
    const box = el("div", "work-card is-editing");
    const head = header(rec, summary(doc), true);
    const status = el("p", "save-status", "All changes saved");
    status.setAttribute("role", "status");
    const link = `${location.origin}${location.pathname}?id=${rec.id}#k=${rec.key}`;
    const copy = btn("btn", "Copy my private link", async () => {
      try { await navigator.clipboard.writeText(link); copy.textContent = "Copied!"; } catch (e) { prompt("Copy your private link:", link); }
      setTimeout(() => { copy.textContent = "Copy my private link"; }, 2000);
    });
    const keep = el("div", "keep-link" + (isNew ? " is-new" : ""),
      el("p", "", el("strong", "", isNew ? `Your ${WORD} is ready. ` : "Your private link. "),
        "Save or bookmark it: it's how you (or your team) get back in to edit from any device. Anyone can see your progress in the log, but only people with this link can see the details and make changes."),
      el("div", "keep-row", copy, btn("btn", "Print", () => window.print())));
    box.append(head, keep, status);

    let timer = null, saving = false, again = false;
    const save = async () => {
      if (saving) { again = true; return; }
      saving = true; status.textContent = "Saving…"; status.className = "save-status is-saving";
      try {
        await saveAll(rec, doc);
        status.textContent = `Saved · ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
        status.className = "save-status";
        const s = summary(doc); head.update(s);
        LIST[rec.id] = { ...(LIST[rec.id] || {}), kind: KIND, name: rec.name, region: rec.region, updatedAt: Date.now(), ...s };
        renderLog();
      } catch (e) {
        status.textContent = "Couldn't save. Check your connection; we'll try again when you make your next change.";
        status.className = "save-status is-error";
      }
      saving = false;
      if (again) { again = false; save(); }
    };
    const changed = (now) => { clearTimeout(timer); status.textContent = "Unsaved changes…"; timer = setTimeout(save, now ? 0 : 700); head.update(summary(doc)); };
    window.addEventListener("beforeunload", e => { if (timer && status.textContent.startsWith("Unsaved")) { save(); e.preventDefault(); } });

    if (IS_CL) buildChecklist(box, doc, changed); else buildVolunteer(box, doc, changed);
    work.replaceChildren(box);
    if (isNew) keep.scrollIntoView({ block: "center" });
  }

  // ---------- Checklist editor ----------
  function buildChecklist(box, doc, changed) {
    (G.checklist || []).forEach((P, pi) => {
      const phase = doc.phases[pi];
      const count = el("span", "phase-count");
      const list = el("ul", "tasks");
      const sec = el("section", "phase", el("div", "phase-head", el("h3", "", P.title), count), list);
      const recount = () => { count.textContent = `${phase.items.filter(x => x.d).length}/${phase.items.length}`; };
      const row = (item) => {
        const cb = input("task-check", "", "", "Done", "checkbox");
        cb.checked = !!item.d;
        const text = input("task-text", item.t, "Describe the task", "Task");
        const who = input("task-who", item.w, "Who", "Who owns this task");
        const del = btn("task-del", "×", () => { phase.items.splice(phase.items.indexOf(item), 1); li.remove(); recount(); changed(true); });
        del.setAttribute("aria-label", "Remove task");
        const li = el("li", item.d ? "is-done" : "", cb, text, who, del);
        cb.addEventListener("change", () => { item.d = cb.checked; li.classList.toggle("is-done", cb.checked); recount(); changed(true); });
        text.addEventListener("input", () => { item.t = text.value.slice(0, 300); changed(); });
        who.addEventListener("input", () => { item.w = who.value.slice(0, 80); changed(); });
        return li;
      };
      phase.items.forEach(it => list.append(row(it)));
      sec.append(btn("add-row", "+ Add a task", () => {
        const it = { t: "", d: false, w: "" }; phase.items.push(it);
        const li = row(it); list.append(li); li.querySelector(".task-text").focus(); recount(); changed();
      }));
      if (P.note) sec.append(el("p", "phase-note", P.note));
      recount();
      box.append(sec);
    });
  }

  // ---------- Volunteer guide editor ----------
  function buildVolunteer(box, doc, changed) {
    const V = G.volunteer || {};
    const field = (label, obj, prop, ph, area) => {
      const i = input("vf", obj[prop], ph, label, area ? "area" : "text");
      i.addEventListener("input", () => { obj[prop] = i.value.slice(0, area ? 1200 : 200); changed(); });
      return el("label", "vf-wrap", el("span", "vf-label", label), i);
    };
    const sec = (title, ...kids) => el("section", "phase vg", el("div", "phase-head", el("h3", "", title)), ...kids);

    box.append(sec("Why we are here", el("p", "vg-text", V.why),
      el("blockquote", "vg-verse", el("p", "", `“${V.verse[0]}”`), el("cite", "", V.verse[1]))));
    box.append(sec("How your team works", el("ul", "vg-list", ...(V.how || []).map(x => el("li", "", x))),
      el("div", "vf-grid", field("Volunteer lead", doc, "lead", "Name"), field("Their cell", doc, "cell", "Phone number"))));

    const stList = el("div", "stations");
    const stRow = s => {
      const on = input("st-on", "", "", "We need this station", "checkbox"); on.checked = s.on !== false;
      const name = input("st-name", s.name, "Station name", "Station name");
      const what = input("st-what", s.what, "What this team does", "What this team does");
      const win = input("st-win", s.win, "The win", "The win");
      const count = input("st-count", s.count, "#", "How many people", "number"); count.min = 0; count.max = 999;
      const lead = input("st-lead", s.lead, "Team lead", "Team lead");
      const del = btn("task-del", "×", () => { doc.stations.splice(doc.stations.indexOf(s), 1); card.remove(); changed(true); });
      del.setAttribute("aria-label", "Remove station");
      const card = el("div", "station" + (s.on === false ? " is-off" : ""),
        el("div", "st-top", on, name, del), what,
        el("div", "st-win-row", el("span", "vf-label", "The win"), win),
        el("div", "st-bottom", el("label", "vf-wrap", el("span", "vf-label", "How many"), count), el("label", "vf-wrap grow", el("span", "vf-label", "Team lead"), lead)));
      on.addEventListener("change", () => { s.on = on.checked; card.classList.toggle("is-off", !on.checked); changed(true); });
      [[name, "name", 80], [what, "what", 200], [win, "win", 200], [count, "count", 4], [lead, "lead", 80]].forEach(([i, k, n]) =>
        i.addEventListener("input", () => { s[k] = i.value.slice(0, n); changed(); }));
      return card;
    };
    doc.stations.forEach(s => stList.append(stRow(s)));
    box.append(sec("Stations", el("p", "vg-text", "Most regionals need some version of these. Untick the ones you don't need, write in how many people you need, and who leads each one."),
      stList, btn("add-row", "+ Add a station", () => {
        const s = { on: true, name: "", what: "", win: "", count: "", lead: "" }; doc.stations.push(s);
        const c = stRow(s); stList.append(c); c.querySelector(".st-name").focus(); changed();
      })));

    box.append(sec("Before your first shift", el("p", "vg-text", "Every volunteer should know these before they arrive. Fill them in once here, so every team lead gives the same answer."),
      el("div", "vf-grid", ...(V.basics || []).map(([k, label]) => field(label, doc.basics, k, "")))));

    const texts = el("div", "texts");
    doc.texts.forEach(t => {
      const a = input("vf text-area", t.t, "", `Text to send ${t.w}`, "area"); a.rows = 3;
      a.addEventListener("input", () => { t.t = a.value.slice(0, 600); changed(); });
      const c = btn("copy-btn", "Copy", async () => { try { await navigator.clipboard.writeText(a.value); c.textContent = "Copied"; } catch (e) { a.select(); } setTimeout(() => { c.textContent = "Copy"; }, 1500); });
      texts.append(el("div", "text-card", el("div", "text-head", el("strong", "", t.w), c), a));
    });
    box.append(sec("Texts to send your team", el("p", "vg-text", "A volunteer who signs up early and hears nothing until the day will not show. Copy, paste, and make it sound like you."), texts));
    box.append(sec("When to get help", el("p", "vg-text", V.help)));
    box.append(sec("Notes for your team", field("Anything else your volunteers should know", doc, "notes", "", true)));
  }
})();
