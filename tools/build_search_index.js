/* Builds js/search-index.js: one searchable list of every character and power
   across the live universes, so the hub can search them all at once.

   Run from the hub folder:  node tools/build_search_index.js
   It reads the sibling site folders (../naruto-verse, ../jujutsu-kaisen-verse, …),
   so run it after any site's data changes, then commit the hub.

   Spoiler-safe: records marked sp: "m" (manga/manhwa only) are left out, and
   only fields every visitor can already see on the site are copied. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const HUB = path.resolve(__dirname, "..");
const ROOT = path.resolve(HUB, "..");

/* Run a site's browser data files in a sandbox and return its `window`. */
function load(site, files, win) {
  // like a browser: the global object *is* window, so `SLV` and `window.SLV` are the same thing
  const ctx = vm.createContext(Object.assign(win, { console }));
  ctx.window = ctx.self = ctx;
  for (const f of files) {
    const p = path.join(ROOT, site, f);
    if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8").replace(/^\s*if \(typeof module[\s\S]*$/m, ""), ctx, { filename: p });
  }
  // `const WORLD = …` at the top level of a script is not a window property
  return Object.assign(ctx.window, { __ctx: ctx });
}
function mediaIndex(site) {
  const win = load(site, ["js/media-index.js"], {});
  return new Set(Array.isArray(win.MEDIA_INDEX) ? win.MEDIA_INDEX : []);
}
const dataFiles = (site) => fs.readdirSync(path.join(ROOT, site, "js", "data")).filter((f) => f.endsWith(".js")).map((f) => "js/data/" + f);
const art = (media, folders, id) => {
  for (const f of folders) for (const x of ["webp", "png", "jpg", "jpeg"]) {
    if (media.has(`assets/thumbs/${f}/${id}.${x}`)) return `assets/thumbs/${f}/${id}.${x}`;
    if (media.has(`assets/${f}/${id}.${x}`)) return `assets/${f}/${id}.${x}`;
  }
  return "";
};
const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
const alts = (e) => [e.jp, e.ko, ...(Array.isArray(e.alt) ? e.alt : [])].filter(Boolean).map(clean).join(" | ");

const out = [];
/* row: [site, kind label, name, alt names, subtitle, link (relative to the site url), image (relative), colour] */
function add(site, kind, e, sub, link, img) {
  if (!e || !e.id || !e.name || e.sp === "m") return;
  out.push([site, kind, clean(e.name), alts(e), clean(sub), link, img || "", /^#[\da-f]{6}$/i.test(e.color || "") ? e.color : ""]);
}

/* ---------- Naruto: one WORLD object, previews open with index.html?open=<kind>:<id> ---------- */
{
  const site = "naruto-verse";
  const win = load(site, ["js/data.js"], {});
  const W = vm.runInContext("typeof WORLD !== 'undefined' ? WORLD : window.WORLD", win.__ctx);
  const media = mediaIndex(site);
  const sets = [
    ["characters", "char", "Shinobi", "characters", (e) => e.title || e.clan],
    ["bijuu", "bijuu", "Tailed Beast", "tail-beast", (e) => `${e.tails}-Tails`],
    ["weapons", "weapon", "Weapon", "weapons", (e) => e.type],
    ["eyes", "eyes", "Dōjutsu", "eyes", (e) => e.clan],
    ["colossi", "colossi", "Colossus", "colossi", (e) => e.type],
    ["kekkei", "kekkei", "Kekkei Genkai", "kekkei-genkai", (e) => e.type]
  ];
  for (const [key, kind, label, folder, sub] of sets)
    for (const e of W[key] || []) add(site, label, e, sub(e), `index.html?open=${kind}:${e.id}`, art(media, [folder], e.id));
}

/* ---------- Jujutsu Kaisen + Mashle: shared engine, window.V.data.<type> ---------- */
const ENGINE = {
  "jujutsu-kaisen-verse": [
    ["characters", "Character", ["characters"]], ["spirits", "Cursed Spirit", ["spirits", "characters"]],
    ["techniques", "Cursed Technique", ["techniques"]], ["domains", "Domain Expansion", ["techniques", "backgrounds"]],
    ["objects", "Cursed Object", ["weapons"]], ["tools", "Cursed Tool", ["weapons"]], ["orgs", "Organization", ["backgrounds"]]
  ],
  "mashle-verse": [
    ["characters", "Character", ["characters"]], ["magic", "Magic", ["magic"]],
    ["creatures", "Magical Creature", ["creatures"]], ["orgs", "Organization", ["academy", "backgrounds"]]
  ],
  "black-clover-verse": [
    ["characters", "Character", ["characters"]], ["magic", "Magic", ["magic"]],
    ["devils", "Devil", ["devils", "creatures"]], ["spirits", "Spirit", ["spirits", "creatures"]],
    ["orgs", "Organization", ["squads", "backgrounds"]]
  ]
};
for (const [site, types] of Object.entries(ENGINE)) {
  const D = load(site, dataFiles(site), { V: { data: {} } }).V.data;
  const media = mediaIndex(site);
  for (const [key, label, folders] of types)
    for (const e of D[key] || []) add(site, label, e, e.role || e.kind, `html/archive.html?view=${encodeURIComponent(e.id)}`, art(media, folders, e.id));
}

/* ---------- Solo Leveling: window.SLV.data.<type> ---------- */
{
  const site = "solo-leveling-verse";
  const D = load(site, dataFiles(site), { SLV: { data: {} } }).SLV.data;
  const media = mediaIndex(site);
  const sets = [
    [D.characters, "Hunter", ["characters", "hunters"], (e) => [e.rank && e.rank + "-rank", e.role].filter(Boolean).join(" · ")],
    [D.monarchs, "Monarch", ["monarchs"], (e) => e.role || e.kind], [D.shadows, "Shadow", ["shadows"], (e) => e.role || e.kind],
    [D.gates, "Gate", ["backgrounds"], (e) => e.rank ? e.rank + "-rank gate" : e.kind], [D.monsters, "Monster", ["monsters"], (e) => e.role || e.kind],
    [D.items, "Equipment", ["weapons"], (e) => e.type || e.kind], [D.skills, "Skill", ["skills"], (e) => e.type],
    [D.world && D.world.orgs, "Guild", ["guilds"], (e) => e.kind || e.type]
  ];
  for (const [list, label, folders, sub] of sets)
    for (const e of list || []) add(site, label, e, sub(e), `html/archive.html?view=${encodeURIComponent(e.id)}`, art(media, folders, e.id));
}

const counts = out.reduce((m, r) => ((m[r[0]] = (m[r[0]] || 0) + 1), m), {});
const body = "/* GENERATED by tools/build_search_index.js from the sibling site folders. Do not edit by hand.\n" +
  "   Row: [site id, kind, name, other names, subtitle, link (relative to the site url), image (relative), colour] */\n" +
  "window.HUB_INDEX = [\n" + out.map((r) => "  " + JSON.stringify(r)).join(",\n") + "\n];\n";
fs.writeFileSync(path.join(HUB, "js", "search-index.js"), body);
console.log(`wrote js/search-index.js: ${out.length} entries`, counts, `(${Math.round(body.length / 1024)} KB)`);
