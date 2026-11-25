/* Anime Verse hub: renders the universe cards from window.HUB_SITES. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sites = Array.isArray(window.HUB_SITES) ? window.HUB_SITES : [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let filter = "all";

  /* ---------- hero numbers ---------- */
  const live = sites.filter((s) => s.status === "live");
  const sum = (label) => live.reduce((n, s) => n + ((s.stats || []).find((x) => x[1] === label) || [0])[0], 0);
  const heroStats = [[live.length, live.length === 1 ? "Universe" : "Universes"], [sum("Characters"), "Characters"], [sum("Relationships"), "Relationships mapped"]];
  $("#hero-stats").innerHTML = heroStats.map(([n, l]) => `<div><b data-count="${n}">0</b><span>${esc(l)}</span></div>`).join("");
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = +el.dataset.count;
    if (reduced) { el.textContent = end; return; }
    const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });

  /* ---------- chips ---------- */
  const counts = { all: sites.length, live: live.length, soon: sites.length - live.length };
  const chipDefs = [["all", "All"], ["live", "Live"], ["soon", "Coming soon"]].filter(([k]) => k === "all" || counts[k]);
  $("#chips").innerHTML = chipDefs.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === filter}">${l} <i>${counts[k]}</i></button>`).join("");
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]"); if (!b) return;
    filter = b.dataset.f;
    $("#chips").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    render();
  });

  /* ---------- cards ---------- */
  const join = (base, path) => base.replace(/\/?$/, "/") + String(path).replace(/^\/|^index\.html$/g, "");
  function card(s, i) {
    const isLive = s.status === "live" && s.url;
    const cover = `assets/covers/${esc(s.id)}.webp`;
    const initials = esc(s.title.split(/\s+/).map((w) => w[0]).join("").slice(0, 2));
    return `<article class="card ${isLive ? "" : "soon"}" style="--a:${esc(s.accent || "#7c8cff")};--i:${i}">
      <div class="cover">
        <img src="${cover}" alt="" loading="${i < 3 ? "eager" : "lazy"}" onerror="this.remove()">
        <span class="mono" aria-hidden="true">${initials}</span>
        <span class="badge">${isLive ? "● Live" : "Coming soon"}</span>
      </div>
      <div class="body">
        <p class="sub">${esc(s.sub || "")}</p>
        <h2>${isLive ? `<a class="stretch" href="${esc(s.url)}">${esc(s.title)}</a>` : esc(s.title)}</h2>
        <div class="tags">${(s.genre || []).map((g) => `<span>${esc(g)}</span>`).join("")}</div>
        <p class="blurb">${esc(s.blurb || "")}</p>
        ${s.stats && s.stats.length ? `<dl class="stats">${s.stats.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>` : ""}
        ${isLive && s.pages && s.pages.length ? `<nav class="pages" aria-label="${esc(s.title)} pages">${s.pages.map(([l, p]) => `<a href="${esc(join(s.url, p))}">${esc(l)}</a>`).join("")}</nav>` : ""}
        <div class="actions">
          ${isLive ? `<a class="enter" href="${esc(s.url)}">Enter universe <span aria-hidden="true">→</span></a>` : `<span class="enter disabled">In development</span>`}
          ${s.repo ? `<a class="repo" href="${esc(s.repo)}" target="_blank" rel="noopener" aria-label="${esc(s.title)} source code on GitHub">Source ↗</a>` : ""}
        </div>
      </div>
    </article>`;
  }

  function render() {
    const q = $("#q").value.trim().toLowerCase();
    const list = sites.filter((s) => (filter === "all" || s.status === filter) &&
      (!q || [s.title, s.sub, s.blurb, ...(s.genre || [])].join(" ").toLowerCase().includes(q)));
    $("#grid").innerHTML = list.map(card).join("");
    $("#empty").hidden = list.length > 0;
    bindTilt();
  }
  $("#q").addEventListener("input", render);
  $("#reset").addEventListener("click", () => { $("#q").value = ""; filter = "all"; $("#chips button").click(); });

  /* ---------- subtle tilt on pointer devices ---------- */
  function bindTilt() {
    if (reduced || !matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(".card").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
        c.style.setProperty("--mx", `${(x + .5) * 100}%`); c.style.setProperty("--my", `${(y + .5) * 100}%`);
      });
      c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
  }

  if (!sites.length) {
    $("#grid").innerHTML = "";
    $("#empty").hidden = false;
    $("#empty").textContent = "No universes are listed yet. Add one to js/sites.js.";
  } else render();

  /* ---------- starfield ---------- */
  const cv = $("#stars"), ctx = cv.getContext("2d");
  let W, H, stars = [];
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * d; H = cv.height = innerHeight * d;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    stars = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 * d + .3, s: Math.random() * .25 + .05, p: Math.random() * 6.28 }));
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      if (!reduced) { s.y -= s.s; if (s.y < 0) s.y = H; }
      ctx.globalAlpha = .35 + .45 * Math.sin(t / 900 + s.p) ** 2;
      ctx.fillStyle = "#cfd6ff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  size(); addEventListener("resize", size); requestAnimationFrame(draw);
})();
