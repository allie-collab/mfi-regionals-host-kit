// "Hosting a regional? Send us your church and city" under the map.
// Builds a ready-to-send email to Allie; nothing is stored on the site.
(function () {
  const $ = id => document.getElementById(id);
  const box = $("pin-us"), K = window.KIT || {};
  if (!box) return;
  const TO = "allie@mfiglobal.org";
  const sel = $("pin-region"), msg = $("pin-msg");
  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  (K.regionals || []).slice().sort((a, b) => (parse(a.start) || 0) - (parse(b.start) || 0)).forEach(r => {
    const o = document.createElement("option"); o.value = o.textContent = r.name; sel.append(o);
  });
  $("pin-send").addEventListener("click", () => {
    const region = sel.value, church = $("pin-church").value.trim(), city = $("pin-city").value.trim();
    if (!region || !church || !city) {
      msg.textContent = "Please choose your regional and add the church name and city.";
      msg.classList.add("is-warn");
      return;
    }
    msg.classList.remove("is-warn");
    const subject = `Host church for the ${region} regional`;
    const body = `Hi Allie,\n\nHere's where our regional is happening:\n\nRegional: ${region}\nChurch: ${church}\nCity: ${city}\n\nThanks!`;
    location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    msg.textContent = `Your email app should open now. If it doesn't, email ${TO} with your regional, church and city.`;
  });
})();
