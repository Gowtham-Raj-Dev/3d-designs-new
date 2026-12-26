# Ulagam Ippo 3D

A gallery of the 3D characters and props made in code for the Ulagam Ippo Shorts. Each model can be turned, played
(walk, wave, dance…) and downloaded as a GLB with its animations, or as a PNG without background.

Plain HTML, CSS and JavaScript. No build step, no packages to install, no ads, no trackers. All addresses are relative,
so the folder works as it is on GitHub Pages, also in a subfolder.

## See it on this PC

    node serve.mjs

Then open http://localhost:5190/ (another port: `node serve.mjs 5200`). Opening `index.html` by double click does not
work: browsers block JavaScript modules on `file://`.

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
   A new Short also needs a line in `VIDEOS`.
3. **Make its picture and its GLB:**

       node tools/build.mjs my-cat

   This writes `thumbs/my-cat.webp`, `models/my-cat.glb` and its line in `models/manifest.json`, then loads the GLB again
   and checks that every clip moves. Without a name it does all models; `--thumbs` makes only the pictures.
   It needs Google Chrome and `puppeteer-core` (set `PUPPETEER_FROM` to the `package.json` of a project that has it;
   the default is the `three-d-models` folder beside this one).

Run step 3 again whenever a model or an action changes.

## What is where

| Path | What |
|---|---|
| `js/models.js` | every model, its text and its actions |
| `js/app.js`, `js/viewer.js` | the page; the 3D view |
| `js/rig.js`, `js/glb.js` | parts and rest pose; model → GLB with baked clips |
| `js/kit/critters.js` | unchanged copy of the video project's character kit |
| `js/kit/real.js`, `js/core.js` | materials and helpers, cut down for the web |
| `assets/` | stone, wood and sky photos (CC0), listed in `assets/credits.json` |
| `vendor/` | three.js and the few addons used |

## Fur

The fur is drawn as thin layers in the browser. A GLB can't hold that, so a downloaded animal has smooth coloured skin
(Sheru Bhai's mane becomes solid tufts). The site says this next to the download button, and its fur switch shows it.

## Licence

Models made by CodeLove, free to use. Textures and skies: [Poly Haven](https://polyhaven.com), CC0. The three people in `assets/people/`: [Quaternius](https://quaternius.com), CC0. three.js: MIT
(`vendor/THREE-LICENSE.txt`).
