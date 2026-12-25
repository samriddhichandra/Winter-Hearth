# Storybook Winter Hearth

**A cozy browser game about warming a winter village, one order and one small kindness at a time.**

## Project Overview & Vision

Storybook Winter Hearth is an Indo-European winter street-food simulation set in a hand-painted, Ghibli-inspired twilight village. A family of four keeps the village hearths glowing: Papa serves at **Chai & Sukoon**, Maa tends the **Mithai** hearth, Didi works the **Winter Bakery**, and Chotu plays by the campfire and snow-fort.

The game pairs Indian winter comfort food and street-stall rituals with snowy village details, warm lights, woodland visitors, and a changing sky. Its central idea is hospitality: players juggle orders, prepare each treat, and earn coins and keepsakes by helping guests feel at home.

## Screenshots

![Winter Hearth screenshot 1](src/assets/Screenshot%202026-12-25%20155426.png)
![Winter Hearth screenshot 2](src/assets/Screenshot%202026-12-25%20155446.png)
![Winter Hearth screenshot 3](src/assets/Screenshot%202026-12-25%20155456.png)
![Winter Hearth screenshot 4](src/assets/Screenshot%202026-12-25%20155508.png)
![Winter Hearth screenshot 5](src/assets/Screenshot%202026-12-25%20155523.png)
![Winter Hearth screenshot 6](src/assets/Screenshot%202026-12-25%20155606.png)

## Core Gameplay & Interactive Features

### Cook, serve, and keep the queue moving

Players select waiting villagers and complete three recipe steps. The middle cooking step has a timing window: holding it for roughly 0.65–0.95 seconds marks a perfect cook. Finish the order and serve it before the guest’s mood runs out. Orders come from two connected fronts: Papa’s chai tapri and Didi’s winter bakery, with Maa’s jalebi batch as a separate pointer-drawn mini-game.

The eight recipes are:

- **Chai & Sukoon:** Adrak Masala Chai, Bun Maska, Gajar Ka Halwa
- **Winter Bakery:** Peppermint Cocoa, Snowberry Waffles, Gingerbread Cookies, Roasted Chestnuts, Spiced Apple Cider

Recipe labels in the implementation are “Warm Bun Maska,” “Snowberry waffle,” “Cinnamon gingerbread,” and “Spiced apple cider.”

### Village interactions and progression

- **Jalebi swirl:** Trace around the kadhai’s circular track before the four-second timer expires. A full turn makes crispy jalebi for a larger reward; completed batches can be delivered to a waiting villager.
- **Chotu’s kite and snow-fort:** Chotu’s patang animates in the sky. The day’s changing goal (serve enough guests or reach a combo) lights lanterns on his snow-fort and can unlock a goal chest.
- **Combo diyas:** Serving in succession builds a combo, lights terracotta diyas, and adds coins to subsequent orders (up to the displayed x5 combo cap).
- **Village life:** A Himalayan stone-arch toy train passes through the village, a cat naps and can be petted, woodland guests visit, and the family and villagers react to play. These details make the canvas feel inhabited while also offering small interactions and badge goals.
- **Village Rush:** During the final 20 seconds, guests arrive faster. Serving four guests during that rush earns the Rush Hour Hero badge.
- **Economy and collection:** Earn coins, tips, perfect-cook bonuses, and goal rewards. Between days, buy permanent upgrades and cosmetic decor/outfits. Badges track combo, Santa orders, cat pets, and rush service. High-mood guests can sometimes leave one of eight collectible letters.

### Procedural Web Audio

The Web Audio API synthesizes sound in the browser; there are no bundled music recordings. Three stations can be cycled at the gramophone: **Pahadi Santoor**, **Rain & Fireplace**, and **Sleigh & Tabla**. The sound layer combines generated tones with winter wind/fire-like textures, tawa-style sizzle, pouring and kulhad cues, bells, and serving feedback. Audio starts/resumes through browser interaction, can be muted, and is disposed when the game unmounts.

### Storybook Postcard Photo Mode & Visitor Letters

Collect letters through play, read them in **Family Letters**, and reuse collected notes as postcard dedications. The postcard studio offers four themes—Golden Hour, Snowfall Memories, Little Diya Wishes, and Moonlit Winter—plus sender, recipient, comfort tag, and dedication editing. It captures the current canvas scene and exports the displayed postcard front as a **2400×1600 PNG**. The modal pauses the game and supports flipping the card to preview its back.

## Modular Architecture & File Map

### App entry and styling

| File | Responsibility |
| --- | --- |
| `src/main.jsx` | Mounts the React app in `#root` under `StrictMode` and imports global CSS. |
| `src/App.jsx` | Root component that renders `StorybookWinterHearth`. |
| `src/StorybookWinterHearth.jsx` | Owns the game HUD, cooking controls, modal state, lazy modal imports, and top-level error boundary. |
| `src/index.css` | Imports Tailwind CSS. |
| `src/App.css` | Starter/demo layout styles; the game view itself is primarily styled in JSX and Tailwind classes. |
| `src/assets/hero.png` | Raster artwork asset available to the app. |
| `src/assets/react.svg` | React starter asset. |
| `src/assets/vite.svg` | Vite starter asset. |
| `src/assets/Screenshot 2026-12-25 *.png` | Screenshots shown in the README gallery. |

### Game modules

| File | Responsibility |
| --- | --- |
| `src/game/constants.js` | Defines recipes, stall groups, scene coordinates/palettes, daily goals, badges, letters, save version, and save migration/loading helpers. |
| `src/game/engineMath.js` | Provides small pure helpers for recipe-step transitions, clearing an order, combo coin calculation, and daily-goal progress. |
| `src/game/useGameEngine.js` | Runs the canvas game state, customer queue, cooking/service economy, input handling, persistence, audio, and render loop; exposes a small imperative API to React. |
| `src/game/canvasPrimitives.js` | Low-level Canvas 2D drawing primitives and staged food illustrations used by the world and recipe UI. |
| `src/game/renderCharacters.js` | Draws Papa, Maa, Didi, Chotu, villagers, cat, snowman, and other animated characters. |
| `src/game/renderWorld.js` | Draws the village, sky, stalls, train, hearth, fort, kite, cat locations, decorations, and other scene objects. |
| `src/game/audio.js` | Creates and disposes the procedural Web Audio engine, sound effects, mute state, and three station patterns. |
| `src/game/postcardExport.js` | Converts the postcard SVG preview to a high-resolution PNG and triggers a browser download. |
| `src/game/__tests__/gameEngine.test.js` | Vitest coverage for recipe-step transitions, active-order reset, combo rewards, and goal progress. |

### React components

| File | Responsibility |
| --- | --- |
| `src/components/HearthErrorBoundary.jsx` | Catches render errors and offers a restart action that remounts the game. |
| `src/components/FoodIcon.jsx` | Renders a recipe’s current food stage into a small canvas icon. |
| `src/components/RecipeModal.jsx` | Shows all recipes, their steps, and lifetime served counts. |
| `src/components/ShopModal.jsx` | Renders purchasable gameplay upgrades and wardrobe/decor options between days. |
| `src/components/LettersModal.jsx` | Shows collected letters and the remaining collectible-letter slots. |
| `src/components/PostcardStudio.jsx` | Provides postcard customization, live front/back preview, theme selection, letter reuse, and export controls. |

### Data flow and runtime

`main.jsx` mounts `App`, which renders `StorybookWinterHearth`. The screen calls `useGameEngine` with a canvas ref and mute-state callback. The hook keeps the high-frequency simulation state in mutable engine objects, publishes a compact UI snapshot to React when values change, and exposes actions such as `step`, `start`, `buy`, `decor`, `pause`, and `exportPostcard` through a ref.

A `requestAnimationFrame` loop clamps elapsed frame time to 50 ms and advances simulation with delta time, keeping movement and timers independent of refresh rate. The canvas is resized for the viewport (device pixel ratio capped at 2). Static village layers are drawn to offscreen canvases during resize and reused; animated characters, weather, guests, effects, and interactions are drawn each frame. Reduced-motion preference suppresses selected ambient motion.

Modals are lazy-loaded with `React.lazy`/`Suspense`. The game saves versioned progression to `localStorage` under `winter-hearth-save-v1`, including coins, day, upgrades, decor, badges, lifetime service counts, and collected letter IDs. Save parsing and writes are guarded so unavailable or malformed storage falls back to a fresh bank. Active shift simulation state is not serialized as a full resumable session.

## Business Logic: What Makes It Distinctive and Where It Gets Tricky

The distinctive loop blends short, tactile cooking with a service-management economy and a narrative keepsake collection. The same service action can affect guest mood, queue pressure, combo, tips, badges, daily goals, letters, and the next day’s buying power. The two stalls share the customer queue and progression, while jalebi adds a parallel timed batch mechanic. Visual elements often reflect gameplay state: combos light diyas, goals light fort lanterns, and a good service moment can produce a letter.

The main implementation pain points are coordination and balance:

1. **Many coupled state transitions:** Order selection, cooking timers, serving animation, guest departure, combo changes, and goal checks must stay in sync across a mutable canvas simulation and React’s UI snapshot.
2. **Two service paths:** Stall recipes use a step sequence, while jalebi uses pointer tracking, batch timing, and a delivery path. Keeping rewards and guest state coherent across both paths is easy to regress.
3. **Economy tuning:** Coins, tips, perfect timing, combo multipliers, upgrades, decor costs, and goal chests all feed one wallet. Small tuning changes can make upgrades trivial or make progress feel slow.
4. **Probabilistic collectibles:** Letters depend on high guest mood and a random roll, so collection completion time varies. The save migration must also filter unknown letter IDs and handle older save shapes safely.
5. **Canvas performance and responsive input:** The scene is custom drawn and interactive across viewport sizes. Cached static layers reduce repeated work, but hit testing, coordinate transforms, resizing, and high-DPI canvases must agree.
6. **Browser constraints:** Audio contexts may begin suspended, storage can be unavailable, and SVG-to-canvas export can fail in some browser environments. Each feature has graceful fallback handling, but browser testing remains useful.

## Getting Started, Testing & Deployment

### Requirements

Use a current Node.js release compatible with Vite 8 and npm.

### Install and run locally

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

### Run tests and build

```bash
npx vitest run
npm run build
```

The production bundle is written to `dist/`. To preview that bundle locally:

```bash
npm run preview
```

### Deploy to Vercel

1. Push the project to a Git provider and import the repository in Vercel, or install the Vercel CLI and link the project.
2. Set the build command to `npm run build` and the output directory to `dist` (Vercel generally detects Vite automatically).
3. Deploy from the project root. No backend or environment variables are required for the current game; progression is stored in each player’s browser.

With the CLI after linking:

```bash
npx vercel
```

For a production deployment:

```bash
npx vercel --prod
```
