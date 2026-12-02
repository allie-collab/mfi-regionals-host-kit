// Sermon & message ideas: one simple grid of idea cards from KIT_GUIDES.sermons in kit-data.js.
(function () {
  const S = (window.KIT_GUIDES || {}).sermons, K = window.KIT || {};
  const list = document.getElementById("more-ideas");
  if (!S || !list) return;
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; kids.forEach(k => { if (k != null && k !== "") n.append(k); }); return n; };
  const ver = encodeURIComponent(K.bibleVersion || "ESV");
  const refLink = ref => {
    const a = el("a", "ref", ref, el("span", "visually-hidden", " on Bible Gateway (opens in a new tab)"));
    a.href = `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=${ver}`;
    a.target = "_blank"; a.rel = "noopener";
    return a;
  };
  document.getElementById("sermon-lead").textContent = S.lead || "";
  (S.ideas || []).forEach(([topic, title, idea, refs]) => list.append(el("li", "",
    el("span", "more-topic", topic), el("strong", "", title), idea ? el("p", "", idea) : "",
    el("div", "refs", ...(refs || []).map(refLink)))));
})();
