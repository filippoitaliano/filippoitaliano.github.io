# giardino.filippoitaliano.com

A vanilla JS front-end and a small Node server, both on Render from `render.yaml`, which the
`giardino` Blueprint applies on every push to `master`. The front-end's build copies out only
what visitors get: a new top-level folder meant for them has to be added to that list.

## The garden has to grow

The logo is generated from how much has been planted on the site (`garden_growth` in
`tools/generate-artifacts.py`), and it is meant to get better every time something is added.

**Whenever an article is added to `data/articles.json`, or an entry to `ARTICLES_BAR_ARTIFACTS`
in `client/components/ArticlesBar.js`, regenerate and commit the result:**

```
python3 tools/generate-artifacts.py client
python3 tools/generate-og-image.py client    # needs the playwright Python package; CHROMIUM_PATH picks the browser
```

- Never hand-edit `client/logo*.svg`, `client/favicon.svg` or `client/artifacts/garden.svg`:
  they are output. Change the generator.
- `Topbar.gardenState` mirrors the growth rule for the logo tooltip: change both together.
- When the garden outgrows what the rule can draw, grow the rule rather than freezing the
  picture. The logo is never finished.

## Articles

- Only the most recent handful is `promoted` (shown in full on the home page): adding one at
  the top means demoting the one at the bottom.
- Every article needs a `date`, `YYYY-MM-DD`, the day it was planted.
- Written in Italian, first person.

## The version in the footer

**Bump `SITE_VERSION` in `client/version.js` on every change that ships.** It is
`anno.mese.build`: the build only goes forward by one, never resets, and the first two numbers
follow the date of the bump.

## Conventions

- No build step, no framework, no dependencies on the front-end.
- The palette is fixed: `#f3ece3` paper, `#f71735` accent, `#2a7061` leaf, `#9a634e` soil,
  `#c6aa4a` wood, `#3a3532` ink.
- Nothing ever scrolls sideways: whatever does not fit scrolls inside its own box, and says so
  with `ScrollHint`.
- Every arrow comes out of `arrowIcon` in `client/icons.js`.
- The topbar's red line is the only separator that is not an `hr`, and no two red lines sit a
  few pixels apart.
- Comments explain why, only where it is not obvious from the code.
