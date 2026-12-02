// Hearts on Fire effects: ticker, countdown and stats, the scroll-lit verse, the regionals map,
// scroll-in glow and the fiery cursor. Everything here is worked out from content.js.
// Purely decorative/extra — the core page works the same if this file never loads.
(function () {
  const K = window.KIT || {};
  const $ = id => document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const SVG = "http://www.w3.org/2000/svg";
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const svgEl = (tag, attrs) => { const n = document.createElementNS(SVG, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };
  document.documentElement.classList.add("fx");
  if (reduce) document.documentElement.classList.add("fx-still");

  const theme = String(K.theme || "Hearts on Fire").trim();
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "").trim()); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const regionals = (Array.isArray(K.regionals) ? K.regionals : [])
    .map(r => ({ ...r, s: parse(r.start), e: parse(r.end) || parse(r.start) }))
    .filter(r => r.s).sort((a, b) => a.s - b.s);
  const fmt = (d, o) => d.toLocaleDateString("en-US", o);

  // ---- Ticker strip under the poster ----
  const ticker = $("ticker");
  if (ticker) {
    const verse = K.welcome && K.welcome.themeVerse && K.welcome.themeVerse.ref;
    const bits = [theme, `MFI Regionals ${K.year || ""}`.trim(), verse, `${regionals.length} regionals`].filter(Boolean);
    const run = () => { const g = el("span", "ticker-run"); bits.forEach(b => { g.append(el("span", "", b), el("i")); }); return g; };
    ticker.append(run(), run(), run(), run());
  }

  // ---- Countdown to the first regional, plus a few numbers ----
  const clock = $("clock");
  if (clock && regionals.length) {
    const first = regionals[0], last = regionals[regionals.length - 1];
    const end = new Date(last.e); end.setDate(end.getDate() + 1);
    const units = [["days", 86400], ["hours", 3600], ["minutes", 60], ["seconds", 1]];
    const cells = units.map(([label]) => {
      const c = el("div", "clock-cell"), n = el("span", "clock-num", "00");
      c.append(n, el("span", "clock-label", label)); clock.append(c); return n;
    });
    const firstOnes = regionals.filter(r => +r.s === +first.s).map(r => r.name);
    const day0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };

    // A quiet "Counting down to" picker; the choice is remembered on this device.
    const KEY = "hostkit:countdown";
    const saved = (() => { try { return localStorage.getItem(KEY) || ""; } catch (e) { return ""; } })();
    const pick = el("select", "clock-pick");
    pick.setAttribute("aria-label", "Choose which regional to count down to");
    pick.append(Object.assign(el("option", "", "the first regional"), { value: "" }));
    regionals.forEach(r => pick.append(Object.assign(el("option", "", `${r.name} · ${fmt(r.s, { month: "short", day: "numeric" })}`), { value: r.name })));
    pick.value = regionals.some(r => r.name === saved) ? saved : "";
    const pickWrap = el("p", "clock-pick-wrap");
    pickWrap.append(el("span", "", "Counting down to "), pick);
    $("clock-note").after(pickWrap);

    const tick = () => {
      const now = new Date(), chosen = regionals.find(r => r.name === pick.value);
      const target = chosen ? chosen.s : first.s;
      const after = chosen ? new Date(chosen.e.getFullYear(), chosen.e.getMonth(), chosen.e.getDate() + 1) : end;
      let left = Math.max(0, Math.floor((target - now) / 1000));
      units.forEach(([, size], i) => { const v = Math.floor(left / size); left -= v * size; cells[i].textContent = String(v).padStart(2, "0"); });
      clock.hidden = now >= target;
      if (chosen) {
        const host = chosen.host && String(chosen.host).trim().toUpperCase() !== "TBA" ? ` · ${chosen.host}` : "";
        $("countdown-title").textContent = now < target ? `${chosen.name} kicks off in` : now < after ? `${chosen.name} is underway` : `${chosen.name} is a wrap`;
        $("clock-note").textContent = `${fmt(chosen.s, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}${host}`;
      } else if (now < first.s) {
        $("countdown-title").textContent = "Regionals kick off in";
        $("clock-note").textContent = `First up: ${firstOnes.join(" and ")} · ${fmt(first.s, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}`;
      } else {
        $("countdown-title").textContent = now < end ? "Regionals are underway" : "That's a wrap";
        const next = regionals.find(r => r.e >= day0());
        $("clock-note").textContent = next ? `Next up: ${next.name}, ${fmt(next.s, { month: "long", day: "numeric" })}` : `Thank you for hosting ${theme}.`;
      }
    };
    pick.addEventListener("change", () => { try { localStorage.setItem(KEY, pick.value); } catch (e) { /* not saved; fine */ } tick(); });
    tick();
    setInterval(tick, 1000);

    const hosts = regionals.filter(r => r.host && String(r.host).trim().toUpperCase() !== "TBA").length;
    const months = new Set(regionals.map(r => r.s.getMonth())).size;
    const stats = [
      [regionals.length, "regionals"],
      [hosts, "host churches confirmed"],
      [months, months === 1 ? "month" : "months"],
      [null, `${fmt(first.s, { month: "short", day: "numeric" })} – ${fmt(last.e, { month: "short", day: "numeric" })}`, "dates"]
    ];
    const list = $("stats");
    stats.forEach(([n, label, extra]) => {
      const li = el("li");
      if (n == null) li.append(el("strong", "stat-range", label), el("span", "", extra));
      else { const s = el("strong", "", String(n)); s.dataset.to = n; li.append(s, el("span", "", label)); }
      list.append(li);
    });
    if (!reduce && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.disconnect();
        list.querySelectorAll("strong[data-to]").forEach(s => {
          const to = +s.dataset.to, t0 = performance.now(); s.textContent = "0";
          const step = t => { const p = Math.min(1, (t - t0) / 1400); s.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
      }), { threshold: .4 });
      io.observe(list);
    } else list.querySelectorAll("strong[data-to]").forEach(s => { s.textContent = s.dataset.to; });
  } else if ($("countdown")) $("countdown").hidden = true;

  // ---- The theme verse, word by word, catching fire as you scroll ----
  const big = $("big-verse"), tv = K.welcome && K.welcome.themeVerse;
  if (big && tv && tv.text) {
    const p = el("p");
    const words = `“${tv.text}”`.split(/\s+/).map(w => { const s = el("span", "w", w); p.append(s, " "); return s; });
    big.append(p, el("cite", "", tv.ref || ""));
    if (reduce) words.forEach(w => w.classList.add("lit"));
    else {
      let queued = false;
      const update = () => {
        queued = false;
        const r = big.getBoundingClientRect(), vh = window.innerHeight;
        const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
        const n = Math.round(prog * words.length * 1.15);
        words.forEach((w, i) => w.classList.toggle("lit", i < n));
      };
      window.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
      update();
    }
  } else if ($("verse")) $("verse").hidden = true;

  // ---- Regionals map ----
  const pins = $("map-pins"), P = window.MAP_POINTS || {}, tip = $("map-tip");
  const cards = {};
  document.querySelectorAll("#regional-list li").forEach(li => { const h = li.querySelector("h3"); if (h) cards[h.textContent.trim()] = li; });
  if (pins) {
    const onMap = regionals.filter(r => P[r.name]);
    if (!onMap.length) { $("map").hidden = true; }
    else {
      // A fuse that runs from regional to regional in date order (mainland only).
      const inset = n => n === "Hawaii" || n === "Puerto Rico" || n === "East Coast Español";
      const route = onMap.filter(r => !inset(r.name)).map(r => P[r.name]);
      let d = route.length ? `M${route[0][0]} ${route[0][1]}` : "";
      for (let i = 1; i < route.length; i++) {
        const [x1, y1] = route[i - 1], [x2, y2] = route[i];
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * .22;
        d += ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
      }
      const fuse = svgEl("path", { d, class: "fuse", pathLength: "1" });
      pins.append(fuse);
      const now = new Date(); now.setHours(0, 0, 0, 0);
      const groups = {};
      onMap.forEach((r, i) => {
        const [x, y] = P[r.name];
        const g = svgEl("g", { class: "pin" + (r.e < now ? " is-past" : ""), transform: `translate(${x} ${y})` });
        g.style.setProperty("--i", i);
        g.append(svgEl("circle", { class: "pin-pulse", r: 10 }), svgEl("circle", { class: "pin-glow", r: 13 }), svgEl("circle", { class: "pin-core", r: 4.5 }),
          svgEl("circle", { class: "pin-hit", r: 18 }));
        g.dataset.name = r.name;
        if (r.name === "Hawaii" || r.name === "Puerto Rico") { const t = svgEl("text", { class: "pin-label", y: 30, "text-anchor": "middle" }); t.textContent = r.name === "Hawaii" ? "HI" : "PR"; g.append(t); }
        pins.append(g);
        (groups[r.name] = g);
      });
      const map = pins.parentElement;
      const show = name => {
        const r = regionals.find(x => x.name === name), g = groups[name];
        if (!r || !g) return;
        pins.querySelectorAll(".pin").forEach(p => p.classList.toggle("is-on", p === g));
        const card = cards[name];
        const when = card && card.querySelector(".when") ? card.querySelector(".when").textContent : fmt(r.s, { month: "long", day: "numeric" });
        const host = card && card.querySelector(".host") ? card.querySelector(".host").textContent : "";
        tip.replaceChildren(el("span", "tip-when", when), el("strong", "", r.name), el("span", "tip-host", host));
        tip.hidden = false;
        const [x, y] = P[name], k = map.clientWidth / 960;
        tip.style.left = `${Math.min(Math.max(x * k, 90), map.clientWidth - 90)}px`;
        tip.style.top = `${y * k}px`;
        tip.classList.toggle("below", y * k < 110);
      };
      const hide = () => { tip.hidden = true; pins.querySelectorAll(".pin.is-on").forEach(p => p.classList.remove("is-on")); };
      pins.addEventListener("pointerover", e => { const g = e.target.closest(".pin"); if (g) show(g.dataset.name); });
      pins.addEventListener("pointerleave", hide);
      pins.addEventListener("click", e => { const g = e.target.closest(".pin"); if (g) show(g.dataset.name); else hide(); });
      Object.entries(cards).forEach(([name, li]) => {
        if (!groups[name]) return;
        li.addEventListener("pointerenter", () => show(name));
        li.addEventListener("pointerleave", hide);
      });
      // Light the map when it scrolls into view.
      if (reduce || !("IntersectionObserver" in window)) map.classList.add("is-lit");
      else {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { map.classList.add("is-lit"); io.disconnect(); } }), { threshold: .2 });
        io.observe(map);
      }
    }
  }

  // ---- Next-up and past badges on the regional cards ----
  {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const next = regionals.find(r => r.e >= today);
    regionals.forEach(r => {
      const li = cards[r.name]; if (!li) return;
      if (r.e < today) li.classList.add("is-past");
      if (next && +r.s === +next.s) { li.classList.add("is-next"); li.prepend(el("span", "badge", r.s <= today ? "Happening now" : "Next up")); }
    });
  }

  // ---- Cards and headings glow in as they scroll into view ----
  if (!reduce && "IntersectionObserver" in window) {
    const targets = document.querySelectorAll("main h2, .cards li, .ghosts li, .theme-verse, .group-title, .stats li");
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-lit"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach((t, i) => { t.classList.add("will-light"); t.style.setProperty("--d", `${(i % 4) * 70}ms`); io.observe(t); });
  }

  // ---- The fiery cursor: a faded, shape-shifting red blob (mouse and trackpad only) ----
  if (finePointer) {
    const cur = el("span", "flame flame-cursor");
    cur.setAttribute("aria-hidden", "true");
    ["fb-haze", "fb-red", "fb-lick", "fb-lick2", "fb-heat"].forEach(c => cur.append(el("i", c)));
    document.body.append(cur);
    document.documentElement.classList.add("flame-on");
    const HOT = 'a, button, [role="button"], .pin, .chip, label, summary';
    let x = -100, y = -100, queued = false;
    const place = () => { queued = false; cur.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
    window.addEventListener("pointermove", e => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x = e.clientX; y = e.clientY;
      cur.classList.add("is-shown");
      cur.classList.toggle("is-hot", !!(e.target.closest && e.target.closest(HOT)));
      if (!queued) { queued = true; requestAnimationFrame(place); }
    }, { passive: true });
    document.addEventListener("pointerleave", () => cur.classList.remove("is-shown"));
    window.addEventListener("blur", () => cur.classList.remove("is-shown"));
    window.addEventListener("pointerdown", () => cur.classList.add("is-down"));
    window.addEventListener("pointerup", () => cur.classList.remove("is-down"));
  }
})();
