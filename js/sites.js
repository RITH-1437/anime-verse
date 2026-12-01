/* ==========================================================================
   ANIME VERSE HUB: the list of universes.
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
    blurb: "Every shinobi, Tailed Beast, legendary weapon, Dōjutsu eye, colossal summon and Kekkei Genkai of the Naruto-verse, plus the interactive Lineage Scroll of bloodlines, teams and reincarnations.",
    stats: [[116, "Characters"], [10, "Tailed Beasts"], [18, "Weapons"], [172, "Relationships"]],
    pages: [["Character Archive", "index.html"], ["Lineage Scroll", "html/scroll.html"]],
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
    stats: [[29, "Characters"], [12, "Monarchs & Rulers"], [13, "Shadows"], [86, "Relationships"]],
    pages: [["Dashboard", "index.html"], ["Archive", "html/archive.html"], ["Hunters", "html/hunters.html"], ["Timeline", "html/timeline.html"], ["Shadow Network", "html/network.html"]],
  },
  {
    id: "jujutsu-kaisen-verse",
    title: "Jujutsu Kaisen Verse",
    sub: "Sorcerers & Curses Archive",
    url: "https://rith-1437.github.io/jujutsu-kaisen-verse/",
    repo: "https://github.com/RITH-1437/jujutsu-kaisen-verse",
    status: "live",
    accent: "#ff2e63",
    genre: ["Curses", "Dark supernatural", "Shonen"],
    blurb: "Sorcerers, curses, cursed techniques and Domain Expansions, with a Special Grade database, clan family trees, a relationship map and the story through the Shibuya Incident. Anime-safe by default.",
    stats: [[67, "Characters"], [34, "Techniques"], [12, "Domains"], [123, "Relationships"]],
    pages: [["Dashboard", "index.html"], ["Archive", "html/archive.html"], ["Grades", "html/grades.html"], ["Techniques", "html/techniques.html"], ["Domains", "html/domains.html"], ["Clans", "html/clans.html"], ["Relationships", "html/network.html"], ["Timeline", "html/timeline.html"]],
  },
  {
    id: "mashle-verse",
    title: "Mashle Verse",
    sub: "Easton Academy Records",
    url: "https://rith-1437.github.io/mashle-verse/",
    repo: "https://github.com/RITH-1437/mashle-verse",
    status: "live",
    accent: "#e6c36f",
    genre: ["Magic academy", "Comedy", "Shonen"],
    blurb: "Easton students, the eight Divine Visionaries and every magic on record, with a Magic Mark gallery, a facts-only character comparison and a relationship map. Anime-safe by default.",
    stats: [[37, "Characters"], [8, "Divine Visionaries"], [33, "Magic"], [48, "Relationships"]],
    pages: [["Dashboard", "index.html"], ["Archive", "html/archive.html"], ["Divine Visionaries", "html/visionaries.html"], ["Magic", "html/magic.html"], ["Magic Marks", "html/marks.html"], ["Compare", "html/compare.html"], ["Relationships", "html/network.html"], ["Timeline", "html/timeline.html"]],
  },
  {
    id: "black-clover-verse",
    title: "Black Clover Verse",
    sub: "Grimoires & Magic Knights",
    url: "https://rith-1437.github.io/black-clover-verse/",
    repo: "https://github.com/RITH-1437/black-clover-verse",
    status: "live",
    accent: "#e8c56a",
    genre: ["Magic knights", "Grimoires", "Shonen"],
    blurb: "The nine Magic Knight squads, the Wizard King, the elves, devils and spirits of Black Clover, with a magic-attribute explorer, a grimoire gallery, a facts-only comparison and a relationship map. Anime-safe by default.",
    stats: [[37, "Characters"], [9, "Captains"], [29, "Magic"], [54, "Relationships"]],
    pages: [["Dashboard", "index.html"], ["Archive", "html/archive.html"], ["Magic Knights", "html/captains.html"], ["Magic", "html/magic.html"], ["Grimoires", "html/grimoires.html"], ["Compare", "html/compare.html"], ["Relationships", "html/network.html"], ["Timeline", "html/timeline.html"]],
  },
  /* Example of a future site: set status to "live" and fill in url once it exists:
  {
    id: "one-piece-verse", title: "One Piece Verse", sub: "Grand Line Log",
    url: "https://rith-1437.github.io/one-piece-verse/", status: "soon", accent: "#e63946",
    genre: ["Pirates", "Adventure"], blurb: "…", pages: [],
  },
  */
];
