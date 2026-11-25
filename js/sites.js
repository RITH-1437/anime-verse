/* ==========================================================================
   ANIME VERSE HUB — the list of universes.
   To add a new website: copy one block below, change the values, add a
   cover image to assets/covers/, and commit. Nothing else needs editing.

   id       unique, lowercase (also the cover filename: assets/covers/<id>.webp)
   title    card title                 sub     small line under the title
   url      the live site address      repo    GitHub repository (optional)
   status   "live" | "soon"            accent  card glow colour (hex)
   genre    tags shown on the card     stats   [[number, label], ...] (optional)
   blurb    one or two sentences       pages   [[label, path], ...] quick links
   ========================================================================== */
window.HUB_SITES = [
  {
    id: "naruto-verse",
    title: "Naruto Verse",
    sub: "Shinobi Chronicles",
    url: "https://rith-1437.github.io/naruto-verse/",
    repo: "https://github.com/RITH-1437/naruto-verse",
    status: "live",
    accent: "#ff8a3d",
    genre: ["Ninja", "Shonen", "Lineage"],
    blurb: "Every shinobi, Tailed Beast and legendary weapon of the Naruto-verse, plus the interactive Lineage Scroll of bloodlines, teams and reincarnations.",
    stats: [[98, "Characters"], [10, "Tailed Beasts"], [17, "Weapons"], [119, "Relationships"]],
    pages: [["Character Archive", "index.html"], ["Lineage Scroll", "scroll.html"]],
  },
  {
    id: "solo-leveling-verse",
    title: "Solo Leveling Verse",
    sub: "Hunter & Monarch Archive",
    url: "https://rith-1437.github.io/solo-leveling-verse/",
    repo: "https://github.com/RITH-1437/solo-leveling-verse",
    status: "live",
    accent: "#8b5cf6",
    genre: ["Hunters", "Dark fantasy", "Manhwa"],
    blurb: "Hunters, Monarchs, the Shadow Army, gates and weapons, with a world timeline, a hunter database and the Shadow Network relationship map. Anime-safe by default.",
    stats: [[24, "Characters"], [12, "Monarchs & Rulers"], [10, "Shadows"], [64, "Relationships"]],
    pages: [["Dashboard", "index.html"], ["Archive", "archive.html"], ["Hunters", "hunters.html"], ["Timeline", "timeline.html"], ["Shadow Network", "network.html"]],
  },
  /* Example of a future site — set status to "live" and fill in url once it exists:
  {
    id: "one-piece-verse", title: "One Piece Verse", sub: "Grand Line Log",
    url: "https://rith-1437.github.io/one-piece-verse/", status: "soon", accent: "#e63946",
    genre: ["Pirates", "Adventure"], blurb: "…", pages: [],
  },
  */
];
