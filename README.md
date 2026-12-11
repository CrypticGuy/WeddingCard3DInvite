# Parushi & Rishabh: wedding invite

An animated 3D invitation. A beagle tugs the thread on a sealed envelope, the card opens to reveal the names, and the camera pulls back to show the meadow is a tiny planet. Scrolling rolls the planet under the beagle from one event to the next: Lagan & Haldaat, Bhaat, Mehendi & Sangeet, the Wedding and the Reception. The dog changes outfit for each one.

Built with Three.js, GSAP and Vite. Every model is generated in code, so there are no 3D files to download.

## Versions

There are five guest invites, `/v1/` to `/v5/`, all the same 3D invite. Each shows only the events listed for it in `versions` at the bottom of [`src/config.js`](src/config.js). The site root opens V1. Every page is a folder (`v1/index.html` and so on) and the build picks up `v<number>/` folders automatically. Art and music live in `public/v1/` and every version loads them from there.

Each version has an A4 PDF in `public/pdf/v<n>.pdf`. They are drawn from the config by the share tool, which runs locally only: `npm run dev`, then open `/share/?v=v3` (code in `src/share/`). To regenerate all five PDFs after changing events, run the dev server and `node scripts/make-pdfs.mjs`.

The share button in the invite draws an image or PDF in the browser with [`src/ui/poster.js`](src/ui/poster.js), from the same config, so it always matches the site.

## Edit the invite

All wording, dates and venues live in [`src/config.js`](src/config.js); the comment above `events` lists every field. In short:

- `start` is the time it begins, with the venue's offset (`+05:30`). `end` is optional: without it the card says "6:00 PM onwards" and calendar entries get a four hour slot.
- `venue`, `address` and an optional landmark `near` show on the card. The venue name and the "Get directions" button open Google Maps, searching for "venue, address". To point at an exact pin instead, paste its link into `maps`.
- `tagline` and `dress` are the line under the title and the "Wear" line.
- The `id` (`haldi`, `bhaat`, `mehendi`, `wedding`, `reception`) picks the 3D scene, meadow and card colours, card art and the dog's outfit, so keep those. A new id still works, with the start meadow and no diorama.
- `dogName` is the name on the gold tag on the beagle's collar. The beagle and its jackets are built in [`src/world/beagle.js`](src/world/beagle.js).

The dioramas are in `src/world/props/` (one file per event id, listed in `index.js`), sharing the pastel colours in `common.js`. Their moving extras (torans, notes, diya flames, petals, fairy lights, sparkles) are thinned per device tier by `fx` in `src/device.js`, only move while their event is on screen, and hold still for visitors who prefer reduced motion.

Music lives in `public/v1/music/` and is set by `music` in the config. Licences and required credits are in [`public/v1/music/CREDITS.md`](public/v1/music/CREDITS.md).

## Colours and skies

The 3D world's colours come from a palette in [`src/world/palettes.js`](src/world/palettes.js): the sky for the opening, the globe and the finale, the water, the page colour behind the canvas, the vignette and how close the camera sits (`view.wide` for the globe, `view.close` for events; above 1 is closer). `original` is the launch look, unchanged. To change what guests see, set `DEFAULT_PALETTE` at the top of that file.

Guests always get the default (`skyglass`). To compare another palette, add `?palette=porcelain` (or any name in that file) to the URL; nothing is remembered between visits. `?zoom=1.3` tries a different globe distance without editing the palette.

Each event's sky follows the time it starts, from the keyframes in [`src/world/sky.js`](src/world/sky.js): morning, afternoon, golden hour, sunset, dusk and night. To pick a sky by hand, add `sky` to the event in `src/config.js`, as an hour (`sky: 19.5`) or a keyframe name (`sky: 'dusk'`). A palette can also fix a sky for an event id in its `events` field, as `original` does.

## Run it

```sh
npm install
npm run dev
```

Useful URL flags: `?skip` jumps past the opening, `?perf` shows the performance monitor, `?tier=lite|medium|high|full|plain` forces a quality tier, `?palette=name` and `?zoom=1.2` try other colours and camera distances (see above).

## Device tiers

[`src/device.js`](src/device.js) picks a tier before heavy code loads, from RAM, CPU cores, GPU name, data saver, network, screen size and a short GPU and CPU speed test. The presets in that file set everything each tier draws and downloads. `src/world/quality.js` then lowers density further at runtime if frames still run slow.

## Publish

Every push to `main` builds the site and deploys it to Cloudflare Pages (`.github/workflows/deploy-cloudflare.yml`) and GitHub Pages (`deploy.yml`). Cloudflare serves every file from its edge; [`public/_headers`](public/_headers) sets how long browsers keep each kind of file (a year for the hashed code and fonts in `assets/`, a day for art, a week for music, an hour for PDFs and link previews), and [`public/_redirects`](public/_redirects) sends retired pages to the invite.

## Performance monitoring

**On a real phone:** open the site with `?perf` on the end of the URL. A panel shows live figures, and Copy report gives you the whole session as JSON.

**Emulated phones:** `npm run perf` builds the site, runs it through a set of phone profiles and writes `perf-report/index.html`. Use `npm run perf -- --seconds 120` for longer runs. It needs Chrome installed.

What each number means, and how far to trust it, is explained at the top of the report. Emulation slows the CPU but cannot slow the GPU, so only a real phone gives true frame rates.

## Maintenance scripts

`node scripts/bake-art.mjs` repaints the watercolour images in `public/v1/art/`. It needs the dev server running.
