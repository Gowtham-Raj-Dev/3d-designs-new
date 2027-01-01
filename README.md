# 3D Designs

Free 3D models: our own, made in code by CodeLove, a set of ready-made ones by Gobkit (CC0), both with animations, and furniture in real size from Amazon Berkeley Objects (CC BY 4.0). Each model can be turned, played (walk, wave, open…) and
downloaded as a GLB with its animations, or as a PNG without background. Many were first made for the Ulagam Ippo Shorts.

Next.js (App Router, TypeScript) exported to plain static files. No ads, no server. The layout loads the CodeLove visit
counter (t.js), and Google Analytics only when its ID is set.

## Run and build

    pnpm install      # always pnpm, never npm
    pnpm dev          # while working: http://localhost:3000
    pnpm build        # writes the site to out/
    pnpm preview      # shows out/ on http://localhost:5191 (another port: node serve.mjs 5200)
    pnpm typecheck

Settings (see `src/lib/site.ts`, which also names the ones for Google Analytics and Search Console; those are empty by default):

| Variable | Default | What |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://3ddesigns.codelove.in` | address used in canonical links, the sitemap and social cards |
| `NEXT_PUBLIC_BASE_PATH` | empty | `/<repo>` when the site is not on a domain of its own |

`.github/workflows/nextjs.yml` builds and publishes to GitHub Pages on every push to `main`. `public/CNAME` holds the domain.

New Year, crackers and numbers are in `js/models-ny.js`; the real-look models of the remade Shorts 26, 32, 34 and 36 are in `js/models-remakes.js`
(their stone shaders become photos and baked pictures in `js/kit/webstone.js`). For AI assistants and scripts the build writes `/llms.txt`, `/llms-full.txt` and
`/catalog.json` (`src/lib/ai.ts`); `/compare/` explains the difference from models.codelove.in.

## Add a model

1. **Build the object.** A small one goes straight into `js/models.js`; a bigger one gets its own file in `js/props/`
   that returns `{ group, …the parts that move }`. Feet at y = 0, front facing +z, real metres.
2. **Register it.** Add one entry to a list in `js/models.js`:

   ```js
   {
     id: "my-cat", group: "animals", en: "Cat", about: "One plain sentence.", video: 50,
     make: async () => (await import("./props/my-cat.js")).myCat(),
     actions: {
       idle: act("Idle", 3, (m, P) => { m.tail.rotation.y = Math.sin(P) * 0.3; }),
     },
     view: [0.4, 0.1], thumb: { action: "idle", p: 0 },
   }
   ```

   `P` runs 0 → 2π over the loop, `p` runs 0 → 1. The model is put back in its rest pose before each frame, so set only
   what moves, and use whole multiples of `P` so that the loop has no jump. Every field is explained at the top of the file.
   `group` is one of `GROUPS` (`js/groups.js`); `video`
   is optional, and a new Short needs a line in `VIDEOS`.
3. **Make its picture and its GLB:**

       pnpm models my-cat

   This writes `public/thumbs/my-cat.webp`, `public/models/my-cat.glb` and its line in `public/models/manifest.json`, then
   loads the GLB again and checks that every clip moves. Without a name it does all models; `--thumbs` makes only the
   pictures. It needs Google Chrome and `puppeteer-core` (set `PUPPETEER_FROM` to the `package.json` of a project that
   has it; the default is the `three-d-models` folder beside this one).
4. `pnpm build`. The page `/model/my-cat/`, the sitemap and the filters follow by themselves.
5. `pnpm og my-cat` for its share picture, then `pnpm build` again. The picture takes its words from the built page.

Run step 3 again whenever a model or an action changes. The model code runs in the page, in the build tool and (only its
words) in Node during `next build`, so don't touch `document` or `window` at the top level of a file, only inside `make`.

A new kind needs a line in `GROUPS`, its texts in `src/lib/kinds.ts`, and its colour in `src/app/globals.css` and `tools/og.mjs`.
The topic pages (Indian temples, trains…) are listed in `src/lib/topics.ts`.

## Ready-made models

`tools/gobkit.txt` lists the models we took from the free [Gobkit](https://gobkit.com) packs (CC0 1.0): file name, our name and
one sentence. The original GLBs are not in this repo; they lie in `~/.cache/three-d-designs/gobkit` (another place: `GOBKIT_DIR`).
After a change in the list:

    node tools/gobkit.mjs             # GLBs with a sensible size, js/gobkit.json, manifest lines
    pnpm models --thumbs --gobkit     # their pictures

The first page shows a parade of twelve of them (`js/walkers.js`, `js/parade.js`). After a change there, run
`node tools/parade.mjs` for its first picture, `public/parade.webp`.

## Furniture

About 2,000 models of [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html), CC BY 4.0. The working files lie in
`~/.cache/three-d-designs/abo` (another place: `ABO_DIR`): `meta.json` (listings), `raw/`, `web/`, `thumb/`.

    node tools/furniture-pick.mjs     # which models, and their names and sentences (--show prints some)
    node tools/furniture-get.mjs      # loads them; can be stopped and started again
    node tools/furniture.mjs          # small GLBs that every program opens
    node tools/furniture-thumbs.mjs   # pictures, and the real colour of each model
    node tools/furniture-pick.mjs     # once more: now a wrong colour in a listing is noticed
    node tools/furniture-join.mjs     # js/furniture.json, public/thumbs and the GLBs in ../three-d-designs-files

A model that is on the site keeps its address. `--fresh` names all of them again: never use it once they are online. Put the source id of a
bad model into `tools/furniture-skip.txt` to leave it out. Topic pages (sofas, grey chairs…) are made in `src/lib/furniture.ts`.

**The GLBs are in a second repo.** One GitHub Pages site may hold 1 GB, so `../three-d-designs-files` is its own repo, `3d-designs-files`, with Pages
on. `NEXT_PUBLIC_FILES_URL` in the workflow points there. Push that repo first, then this one. `pnpm preview` serves the folder under `/files/`.

## Search engines and AI assistants

`/llms.txt`, `/llms-full.txt` and `/catalog.json` are for AI assistants and scripts (`src/lib/ai.ts`). After a deploy is live, `node tools/indexnow.mjs`
sends the new addresses to Bing and the other IndexNow engines.

## What is where

| Path | What |
|---|---|
| `src/app/`, `src/components/` | pages; the gallery and the model page |
| `src/lib/site.ts`, `src/lib/catalog.ts` | name and address; model texts for the pages |
| `src/lib/seo.ts`, `src/lib/kinds.ts`, `src/lib/topics.ts` | titles and structured data; category and topic pages |
| `js/models.js` | every model, its text and its actions |
| `js/gobkit.json`, `js/glbrig.js` | the ready-made models; how a GLB is posed |
| `js/viewer.js`, `js/rig.js`, `js/glb.js` | the 3D view; parts and rest pose; model → GLB with baked clips |
| `js/kit/critters.js` | unchanged copy of the video project's character kit |
| `js/kit/real.js`, `js/core.js` | materials and helpers, cut down for the web |
| `public/assets/` | stone, wood and sky photos (CC0), listed in `credits.json` |
| `tools/` | makes the pictures, GLBs and share pictures (`og.mjs`) |

The model code imports `/core.js` and `/kit/…`; `tsconfig.json` (`paths`) and the import map in `tools/build.html` point
those to `js/`. three.js is only loaded when a 3D view opens: a model page, the front page, or the mouse on a card.

## Fur

The fur is drawn as thin layers in the browser. A GLB can't hold that, so a downloaded animal has smooth coloured skin
(Sheru Bhai's mane becomes solid tufts). The site says this next to the download button, and its fur switch shows it.

## Licence

Models made by CodeLove, free to use. Those in `js/gobkit.json`: [Gobkit](https://gobkit.com), CC0 1.0. Textures and skies: [Poly Haven](https://polyhaven.com), CC0. three.js: MIT
(`public/THREE-LICENSE.txt`).
