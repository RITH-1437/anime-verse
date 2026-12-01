# Anime Verse: Universe Hub

The portal at **https://rith-1437.github.io/anime-verse/** (repo [anime-verse](https://github.com/RITH-1437/anime-verse)) that links to every Anime Verse site:

| Universe | Live site | Repo |
|---|---|---|
| Naruto Verse | https://rith-1437.github.io/naruto-verse/ | [naruto-verse](https://github.com/RITH-1437/naruto-verse) |
| Solo Leveling Verse | https://rith-1437.github.io/solo-leveling-verse/ | [solo-leveling-verse](https://github.com/RITH-1437/solo-leveling-verse) |
| Jujutsu Kaisen Verse | https://rith-1437.github.io/jujutsu-kaisen-verse/ | [jujutsu-kaisen-verse](https://github.com/RITH-1437/jujutsu-kaisen-verse) |
| Mashle Verse | https://rith-1437.github.io/mashle-verse/ | [mashle-verse](https://github.com/RITH-1437/mashle-verse) |
| Black Clover Verse | https://rith-1437.github.io/black-clover-verse/ | [black-clover-verse](https://github.com/RITH-1437/black-clover-verse) |

Static HTML/CSS/JS, no build step. Open `index.html` locally or serve the folder.

## How GitHub Pages fits together

Every repo with Pages enabled is served under `https://rith-1437.github.io/<repo>/`, so the hub lives at
`/anime-verse/` next to `/naruto-verse/`, `/solo-leveling-verse/`, `/jujutsu-kaisen-verse/` and `/mashle-verse/`. The sites stay in separate repos and
don't need to change. The hub links to them with absolute URLs, so it works from any address.

To serve the hub at the bare domain `https://rith-1437.github.io/` instead, push this folder to a repo
named exactly `RITH-1437.github.io`.

## Adding a new universe

1. Publish the new site in its own repo (for example `one-piece-verse`) with GitHub Pages enabled.
2. Add one entry to `js/sites.js`. The file shows every field, with a commented example.
3. Add a portrait cover at `assets/covers/<id>.webp` (3:4, about 600×800). Without one, the card shows the title's initials.
4. Add the site to the table above and to the `<noscript>` link list in `index.html` (shown when JavaScript is off).
5. Optional: `python tools/make_og.py` rebuilds the social preview image `assets/og.jpg` with the new cover (needs Pillow).
6. Run `python tools/check_hub.py`. It fails if a cover, README row or local link is missing.
7. Run `node tools/build_search_index.js` to refresh the cross-universe search (`js/search-index.js`). Re-run it whenever any site's data changes; it reads the sibling site folders and leaves out spoiler (`sp: "m"`) records.
8. Commit and push. The card, search, status and genre filters, sort and hero totals update automatically.

The hero totals add up the `Characters` and `Relationships` entries of each live site's `stats`, so keep those labels exact.

Use `status: "soon"` to show a site as *Coming soon* before it's published.

## Using the hub

- Search matches titles, taglines, blurbs, genres and page names. Press `/` to jump to the search box and `Esc` to clear it.
- Filter by status (All / Live / Coming soon) or by genre, and sort by Featured, A to Z or Most characters.
- The current view is kept in the address bar (`?q=…&status=…&genre=…&sort=…`), so a filtered view can be shared.
- Keyboard: Tab moves through each card's title, page links and source link; arrow keys (and Home / End) jump between card titles.
- With "reduce motion" turned on in the OS, the starfield is static and the counters show their final values.

## Files

```text
index.html        page shell
css/hub.css       styles
js/sites.js       ← the list of universes (the only file you edit to add a site)
js/hub.js         renders cards, search, filters, sort, count-up stats, starfield
assets/covers/    one cover per site, named <id>.webp
assets/og.jpg     1200×630 link preview image (Open Graph)
tools/            check_hub.py (sanity checks), make_og.py (rebuilds og.jpg),
                  build_search_index.js (search across every universe)
.nojekyll         serve files as-is on GitHub Pages
```
