/* Anime Verse hub: renders the universe cards from window.HUB_SITES. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sites = Array.isArray(window.HUB_SITES) ? window.HUB_SITES : [];
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;
  const state = { filter: "all", tag: "", sort: "featured" };

  const isLive = (s) => s.status === "live" && !!s.url;
  const stat = (s, label) => ((s.stats || []).find((x) => x[1] === label) || [0])[0];
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* Pick black or white text for the accent-coloured button, whichever reads better (WCAG contrast). */
  function lum(hex) {
    const m = /^#?([\da-f]{6})$/i.exec(hex || ""); if (!m) return 0.2;
    return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  }
  const onAccent = (hex) => { const l = lum(hex); return (1.05 / (l + 0.05)) >= ((l + 0.05) / 0.0537) ? "#fff" : "#0b0b14"; };

  /* ---------- hero numbers ---------- */
  const live = sites.filter(isLive);
  const sum = (label) => live.reduce((n, s) => n + (+stat(s, label) || 0), 0);
  const heroStats = [[live.length, live.length === 1 ? "Universe" : "Universes"], [sum("Characters"), "Characters"], [sum("Relationships"), "Relationships mapped"]];
  $("#hero-stats").innerHTML = heroStats.map(([n, l]) =>
    `<div><dt>${esc(l)}</dt><dd><span class="sr">${n}</span><b data-count="${n}" aria-hidden="true">${reduced ? n : 0}</b></dd></div>`).join("");
  if (!reduced) {
    $$("[data-count]").forEach((el) => {
      const end = +el.dataset.count, t0 = performance.now();
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- cards (rendered once; filtering only toggles `hidden`) ---------- */
  const join = (base, path) => base.replace(/\/?$/, "/") + String(path).replace(/^\/|^index\.html$/g, "");
  function card(s, i) {
    const on = isLive(s);
    const id = `u-${esc(s.id)}`;
    const accent = /^#[\da-f]{6}$/i.test(s.accent || "") ? s.accent : "#7c8cff";
    const initials = esc(String(s.title).split(/\s+/).map((w) => w[0]).join("").slice(0, 2));
    return `<article class="card${on ? "" : " soon"}" style="--a:${accent};--on-a:${onAccent(accent)};--i:${i}" aria-labelledby="${id}" data-id="${esc(s.id)}">
      <div class="cover">
        <img src="assets/covers/${esc(s.id)}.webp" alt="" width="600" height="800" decoding="async" loading="${i < 2 ? "eager" : "lazy"}"${i === 0 ? ' fetchpriority="high"' : ""} onerror="this.remove()">
        <span class="mono" aria-hidden="true">${initials}</span>
        <span class="badge">${on ? '<span aria-hidden="true">● </span>Live' : "Coming soon"}</span>
      </div>
      <div class="body">
        <p class="sub">${esc(s.sub || "")}</p>
        <h3 id="${id}">${on ? `<a class="stretch" href="${esc(s.url)}">${esc(s.title)}</a>` : esc(s.title)}</h3>
        <ul class="tags" aria-label="Genres">${(s.genre || []).map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
        <p class="blurb">${esc(s.blurb || "")}</p>
        ${s.stats && s.stats.length ? `<dl class="stats">${s.stats.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join("")}</dl>` : ""}
        ${on && s.pages && s.pages.length ? `<nav class="pages" aria-label="${esc(s.title)} pages">${s.pages.map(([l, p]) => `<a href="${esc(join(s.url, p))}">${esc(l)}</a>`).join("")}</nav>` : ""}
        <div class="actions">
          ${on ? `<a class="enter" href="${esc(s.url)}" tabindex="-1" aria-hidden="true">Enter universe <span>→</span></a>` : `<span class="enter disabled">In development</span>`}
          ${s.repo ? `<a class="repo" href="${esc(s.repo)}" target="_blank" rel="noopener">Source<span class="sr"> code of ${esc(s.title)} on GitHub (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>` : ""}
        </div>
      </div>
    </article>`;
  }

  const grid = $("#grid");
  grid.innerHTML = sites.map(card).join("");
  const cards = new Map($$(".card", grid).map((el) => [el.dataset.id, el]));
  // Play the entrance animation once, then drop it so later re-ordering never replays it.
  setTimeout(() => grid.classList.add("settled"), 600 + sites.length * 90);

  /* ---------- status + genre chips ---------- */
  const counts = { all: sites.length, live: live.length, soon: sites.length - live.length };
  const chipDefs = [["all", "All"], ["live", "Live"], ["soon", "Coming soon"]].filter(([k]) => k === "all" || counts[k]);
  $("#chips").innerHTML = chipDefs.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === state.filter}">${l} <i aria-hidden="true">${counts[k]}</i><span class="sr">(${counts[k]})</span></button>`).join("");

  const genres = [...new Set(sites.flatMap((s) => s.genre || []))].sort((a, b) => a.localeCompare(b));
  $("#tags").innerHTML = genres.length > 1 ? genres.map((g) => `<button type="button" data-tag="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join("") : "";

  $("#chips").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) { state.filter = b.dataset.f; apply(); } });
  $("#tags").addEventListener("click", (e) => { const b = e.target.closest("[data-tag]"); if (b) { state.tag = state.tag === b.dataset.tag ? "" : b.dataset.tag; apply(); } });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; apply(); });
  $("#q").addEventListener("input", () => apply());
  $("#reset").addEventListener("click", () => { $("#q").value = ""; Object.assign(state, { filter: "all", tag: "", sort: state.sort }); apply(); $("#q").focus(); });

  const haystack = new Map(sites.map((s) => [s.id, [s.title, s.sub, s.blurb, ...(s.genre || []), ...(s.pages || []).map((p) => p[0])].join(" ").toLowerCase()]));
  const sorters = {
    featured: () => 0,
    az: (a, b) => a.title.localeCompare(b.title),
    characters: (a, b) => (+stat(b, "Characters") || 0) - (+stat(a, "Characters") || 0),
  };

  function apply() {
    const terms = $("#q").value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const ordered = sites.map((s, i) => [s, i]).sort(([a, i], [b, j]) => (sorters[state.sort] || sorters.featured)(a, b) || i - j).map(([s]) => s);
    let shown = 0;
    for (const s of ordered) {
      const el = cards.get(s.id);
      const ok = (state.filter === "all" || (state.filter === "live") === isLive(s)) &&
        (!state.tag || (s.genre || []).includes(state.tag)) &&
        terms.every((t) => haystack.get(s.id).includes(t));
      el.hidden = !ok; if (ok) shown++;
      grid.appendChild(el); // keeps DOM (and tab) order in sync with the visual order
    }
    $$("#chips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === state.filter));
    $$("#tags button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tag === state.tag));
    $("#sort").value = state.sort;
    const filtered = shown !== sites.length;
    $("#result-count").textContent = filtered ? `Showing ${shown} of ${plural(sites.length, "universe", "universes")}` : `${plural(sites.length, "universe", "universes")}`;
    const found = crossSearch(terms);
    $("#empty").hidden = shown > 0 || found > 0;   // a character hit is a result even when no universe card matches
    if (!shown && found) $("#result-count").textContent = `No universe is named that, but ${plural(found, "character or power matches", "characters and powers match")}.`;
    syncURL(terms.join(" "));
  }

  /* ---------- search inside every universe (js/search-index.js, built by tools/build_search_index.js) ---------- */
  const INDEX = Array.isArray(window.HUB_INDEX) ? window.HUB_INDEX : [];
  const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const siteById = new Map(live.map((s) => [s.id, s]));
  const accentOf = (s) => (/^#[\da-f]{6}$/i.test(s.accent || "") ? s.accent : "#7c8cff");
  const rows = INDEX.filter((r) => siteById.has(r[0])).map((r) => ({
    site: r[0], kind: r[1], name: r[2], alt: r[3], sub: r[4], link: r[5], img: r[6], color: r[7],
    n: fold(r[2]), hay: fold([r[2], r[3], r[4], r[1]].join(" "))
  }));
  const PER_SITE = 6;
  let groups = new Map();

  const PEOPLE = new Set(["Shinobi", "Character", "Hunter", "Monarch", "Tailed Beast", "Cursed Spirit"]);
  function score(r, terms, q) {
    if (!terms.every((t) => r.hay.includes(t))) return -1;
    const person = PEOPLE.has(r.kind) ? 15 : 0;
    if (r.n === q) return 100 + person;
    if (r.n.startsWith(q) || r.n.split(/[\s\-·'()]+/).some((w) => w.startsWith(terms[0]))) return 70 + person;
    if (r.n.includes(q)) return 40 + person;
    return 10 + person;   // matched an other-language name, title or kind
  }
  function itemHtml(r) {
    const s = siteById.get(r.site);
    const ini = r.name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
    return `<li><a class="xs-item" href="${esc(join(s.url, r.link))}">
      <span class="xs-av" style="--c:${esc(r.color || accentOf(s))}" aria-hidden="true">${esc(ini)}${r.img ? `<img src="${esc(join(s.url, r.img))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</span>
      <span class="xs-txt"><b>${esc(r.name)}</b><small>${esc(r.kind)}${r.sub ? ` · ${esc(r.sub)}` : ""}</small></span></a></li>`;
  }
  function crossSearch(rawTerms) {
    const terms = rawTerms.map(fold), q = terms.join(" ");
    const box = $("#xsearch");
    groups = new Map();
    if (q.length < 2 || !rows.length) { box.hidden = true; return 0; }
    const hits = rows.map((r) => [r, score(r, terms, q)]).filter(([, s]) => s >= 0)
      .sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).map(([r]) => r);
    box.hidden = !hits.length;
    if (!hits.length) return 0;
    hits.forEach((r) => { if (!groups.has(r.site)) groups.set(r.site, []); groups.get(r.site).push(r); });
    $("#xsearch-count").textContent = `· ${hits.length} in ${plural(groups.size, "universe", "universes")}`;
    $("#xs-groups").innerHTML = [...groups].map(([id, list]) => {
      const s = siteById.get(id), more = list.length - PER_SITE;
      return `<section class="xs-group" style="--a:${accentOf(s)}" aria-label="${esc(s.title)}">
        <h3><a href="${esc(s.url)}">${esc(s.title)}</a> <span>${list.length}</span></h3>
        <ul>${list.slice(0, PER_SITE).map(itemHtml).join("")}</ul>
        ${more > 0 ? `<button type="button" class="xs-more" data-more="${esc(id)}">Show ${more} more</button>` : ""}
      </section>`;
    }).join("");
    return hits.length;
  }
  $("#xs-groups").addEventListener("click", (e) => {
    const b = e.target.closest("[data-more]"); if (!b) return;
    const ul = b.previousElementSibling;
    ul.insertAdjacentHTML("beforeend", (groups.get(b.dataset.more) || []).slice(PER_SITE).map(itemHtml).join(""));
    const first = ul.children[PER_SITE] && ul.children[PER_SITE].querySelector("a");
    b.hidden = true;
    if (first) first.focus();
  });

  /* Keep the current view in the URL (?q=&status=&genre=&sort=) so it can be shared or bookmarked. */
  function syncURL(q) {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (state.filter !== "all") p.set("status", state.filter);
    if (state.tag) p.set("genre", state.tag);
    if (state.sort !== "featured") p.set("sort", state.sort);
    const url = location.pathname + (p.toString() ? "?" + p : "") + location.hash;
    if (url !== location.pathname + location.search + location.hash) {
      try { history.replaceState(null, "", url); } catch (e) { /* file:// in some browsers */ }
    }
  }
  (function readURL() {
    const p = new URLSearchParams(location.search);
    if (p.get("q")) $("#q").value = p.get("q");
    if (chipDefs.some(([k]) => k === p.get("status"))) state.filter = p.get("status");
    if (genres.includes(p.get("genre"))) state.tag = p.get("genre");
    if (p.get("sort") in sorters) state.sort = p.get("sort");
  })();

  if (!sites.length) {
    $("#empty").hidden = false;
    $("#empty-msg").textContent = "No universes are listed yet. Add one to js/sites.js.";
    $("#reset").hidden = true;
  } else apply();

  /* ---------- keyboard ---------- */
  // "/" focuses search, Escape clears it.
  addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); $("#q").focus(); }
  });
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Escape" && e.target.value) { e.preventDefault(); e.target.value = ""; apply(); } });
  // Arrow keys move between card titles (Home/End jump to first/last visible card).
  grid.addEventListener("keydown", (e) => {
    if (!e.target.matches(".stretch") || !["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    const links = $$(".card:not([hidden]) .stretch", grid);
    const i = links.indexOf(e.target), last = links.length - 1;
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: last }[e.key];
    if (next >= 0 && next <= last) { e.preventDefault(); links[next].focus(); }
  });

  /* ---------- subtle tilt on pointer devices ---------- */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    grid.addEventListener("pointermove", (e) => {
      const c = e.target.closest(".card"); if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      c.style.setProperty("--mx", `${(x + 0.5) * 100}%`); c.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    });
    grid.addEventListener("pointerout", (e) => {
      const c = e.target.closest(".card"); if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
    });
  }

  /* ---------- starfield (static when reduced motion is on; paused in background tabs) ---------- */
  const cv = $("#stars"), ctx = cv.getContext && cv.getContext("2d");
  if (!ctx) return;
  let W = 0, H = 0, vw = 0, stars = [], raf = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    // Mobile browsers fire resize when the URL bar slides; only reseed when the width changes.
    const reseed = innerWidth !== vw;
    vw = innerWidth;
    W = cv.width = innerWidth * d; H = cv.height = innerHeight * d;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    if (reseed || !stars.length) {
      stars = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 * d + 0.3, s: Math.random() * 0.25 + 0.05, p: Math.random() * 6.28 }));
    } else stars.forEach((s) => { s.y = Math.min(s.y, H); });
  }
  function paint(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#cfd6ff";
    for (const s of stars) {
      if (!reduced) { s.y -= s.s; if (s.y < 0) s.y = H; }
      ctx.globalAlpha = reduced ? 0.35 + 0.45 * Math.sin(s.p) ** 2 : 0.35 + 0.45 * Math.sin(t / 900 + s.p) ** 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    }
  }
  function loop(t) { paint(t); raf = requestAnimationFrame(loop); }
  function start() { cancelAnimationFrame(raf); raf = 0; if (reduced || document.hidden) paint(0); else raf = requestAnimationFrame(loop); }
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduced || !raf) paint(0); }, 120); });
  document.addEventListener("visibilitychange", start);
  motionQuery.addEventListener?.("change", (e) => { reduced = e.matches; start(); });
  size(); start();
})();
