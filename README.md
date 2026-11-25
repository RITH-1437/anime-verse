# Anime Verse — Universe Hub

The portal at **https://rith-1437.github.io/anime-verse/** (repo [anime-verse](https://github.com/RITH-1437/anime-verse)) that links to every Anime Verse site:

| Universe | Live site | Repo |
|---|---|---|
| Naruto Verse | https://rith-1437.github.io/naruto-verse/ | [naruto-verse](https://github.com/RITH-1437/naruto-verse) |
| Solo Leveling Verse | https://rith-1437.github.io/solo-leveling-verse/ | [solo-leveling-verse](https://github.com/RITH-1437/solo-leveling-verse) |

Static HTML/CSS/JS, no build step. Open `index.html` locally or serve the folder.

## How GitHub Pages fits together

Every repo with Pages enabled is served under `https://rith-1437.github.io/<repo>/`, so the hub lives at
`/anime-verse/` next to `/naruto-verse/` and `/solo-leveling-verse/`. The sites stay in separate repos and
don't need to change. The hub links to them with absolute URLs, so it works from any address.

To serve the hub at the bare domain `https://rith-1437.github.io/` instead, push this folder to a repo
named exactly `RITH-1437.github.io`.

## Adding a new universe

1. Publish the new site in its own repo (for example `one-piece-verse`) with GitHub Pages enabled.
2. Add one entry to `js/sites.js`. The file shows every field, with a commented example.
3. Add a portrait cover at `assets/covers/<id>.webp` (about 600×800). Without one, the card shows the title's initials.
4. Commit and push. The card, search, "Live / Coming soon" filter and hero totals update automatically.

Use `status: "soon"` to show a site as *Coming soon* before it's published.

## Files

```text
index.html        page shell
css/hub.css       styles
js/sites.js       ← the list of universes (the only file you edit to add a site)
js/hub.js         renders cards, search, filters, count-up stats, starfield
assets/covers/    one cover per site, named <id>.webp
.nojekyll         serve files as-is on GitHub Pages
```
