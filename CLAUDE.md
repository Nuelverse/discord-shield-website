# Hodor — landing page

The site for **Hodor**, a self-hosted Discord security bot for web3
communities. Static: plain HTML, CSS and vanilla JS. No framework, no build
step. Open `index.html` in a browser, edit, refresh.

```
index.html    the page
style.css     all styling
script.js     one interaction: the photo strip
favicon.svg
og-image.png  1200x630
img/          six product screenshots, real ones
```

- **Live:** https://nuelverse.github.io/discord-shield-website
- **Bot repo:** https://github.com/Nuelverse/Discord-Shield-Security-Bot
- **Bot source (local):** `C:\Users\Nuel\Desktop\Discord-Shield`

This replaced an earlier dark brass-and-charcoal marketing page. That version
is in git history immediately before this commit if any of it is wanted again.

## The design

A notebook page. Ruled paper, handwriting, things pinned and taped to it.

Fonts are Caveat (display) and Patrick Hand (body) — the same pair
stonkers.finance uses, which was the visual reference. Architects Daughter
carries annotations and captions.

### Palette — three accents, each with a job

| Token | Colour | Means |
|---|---|---|
| `--amber` | `#d99a24` | Hodor himself — the name, the door, the brand |
| `--blue` | `#2c5fa8` | the bot doing its job — the figure, verdicts |
| `--margin` | `#d1554f` | the human's pen — margin rules, annotations, threats |

Cream paper and blue rules aren't a brand choice, they're the notebook. Five
colours on screen only work because each has a job. Keep it that way.

### Three fasteners, three meanings

Pushpins hold **notes**. Tape holds the **sticky**. Album corner mounts hold
**photographs**. Don't mix them — the distinction is what tells a reader what
kind of thing they're looking at.

### Techniques that are easy to break

- **Rough borders** — `filter: url(#rough)` is applied to a `::before` border
  layer only, never the element. Filter a whole card and its text smears.
- **Ruled lines** live on a fixed `body::before` layer rather than
  `background-attachment: fixed` — mobile browsers ignore that for
  performance, and the lines would scroll with the writing.
- **Pinned notes use explicit flex columns, not CSS multicol.** An absolutely
  positioned pin inside a multicol container gets painted once per column
  fragment in Chrome, which duplicates pins.
- Below 1150px the three `.col` wrappers become `display: contents`, so the
  six notes flow into whatever column count exists. Three wrappers don't
  divide into two columns; that left a dead half-row.
- Below 700px every light surface is darkened. The desktop palette assumes a
  screen at arm's length in a lit room; the same near-whites held close, at
  night, glare, and there's no dark mode to escape to.

### The photo strip (script.js)

`.shot` is a fixed-size **slot**; `.card` inside it is absolutely positioned
and is the thing that grows. Layout only ever sees the slot, so a pop can
never shift the row or the page — structural, not a matter of timing. Each
card carries its own `--ar` (image height ÷ width) inline; the images are
fixed and authored, so nothing is measured at runtime.

Hard-won, all of it costly to rediscover:

- **No `scroll-snap`.** It reverted every small wheel delta back to the
  nearest card centre, so the strip looked frozen while the handler fired
  perfectly. It also caused a blink loop and a snap-back on short scrolls.
  Don't reintroduce it.
- The wheel handler needs `{ passive: false }` or `preventDefault()` is
  ignored, and it must set `scrollLeft`, never a transform.
- Exactly one rule picks the open photo: the one under the pointer. An earlier
  second rule ("centre card while scrolling") fought it and caused blinking.
- A photo must be ≥90% visible before it may open, or an edge card grows into
  the clip boundary and comes out sliced.
- `overRow()` gates both the pop and the wheel, so the interactive area
  matches the visible photos rather than the strip's tall padding.

## Voice

**Hodor speaks in the first person** — "what i do", "take me", "i'm not a
black box". Lowercase, warm, plain. The signature is the only third-person
part.

Sober copy against childlike visuals is the contrast that makes the page work.
Don't make the writing cute to match the crayons — this page asks a protocol
team to hand a bot Administrator.

### Rules learned the hard way

- **Never invent a number.** An early version had a tally of "threats blocked".
  The bot is self-hosted with no telemetry, so no such number can exist, and
  the same page says it reports nowhere.
- **The allowlist is the thesis, not the scanner.** Hodor doesn't try to
  recognise bad links; it permits the domains you listed and removes
  everything else. The 5-pass scanner supports that, it isn't the headline.
- **Panic mode is deliberately absent from the feature notes** (author's call),
  though it appears in the masthead bio and the repo description.
- The screenshots are real, from a real server. The `03:12` timeline is
  illustrative and worded as a pattern, not as a specific incident.

## The product

Read `README.md` in the bot repo before writing feature copy. Writing it from
memory once produced a page built around the wrong central feature.

## Still open

- No section navigation on mobile — the side tabs hide below 1320px.
- The bot's GitHub repo is still named `Discord-Shield-Security-Bot`; renaming
  it means updating the links here and the clone command in its README.
- The masthead bio mentions panic lockdown while the feature notes don't. A
  reader may take that as an omission rather than a choice.
