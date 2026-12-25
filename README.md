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

## Player Guide: From First Shift to Winter Keepsake

This section describes the complete player-facing loop, including the HUD, orders, daily goals, progression, letters, and postcard studio.

### Starting and running a shift

Choose **Start Shift** on the opening screen. The opening screen shows your current day, lifetime-coin rank, and that day’s goal. A shift is timed; the HUD shows the remaining seconds, purse, combo, recipe book, Family Letters, postcard camera, sound control, and (while playing) a goal progress bar and current generated audio station. When time runs out, the day summary reports stars, orders served, goal status, coin breakdown, best combo, purse total, and badge progress. Buy upgrades or decor there, then choose **Start Next Day**.

The scene is pointer-friendly on desktop and touch screens. Tap a villager to select their order. The lower cooking panel displays the stall, recipe, three illustrated steps, and the currently available action. Complete the steps in order, then press **Serve**. The game also has a double-tap **Reset progress** control on the opening screen; the second tap confirms erasing this browser’s saved progress.

### All recipes and cooking steps

The Recipe Book lists every recipe, its three steps, and the lifetime number served. Bakery and chai-tapri orders share the customer queue and the same serve flow.

| Stall | Recipe | Step 1 | Step 2 | Step 3 |
| --- | --- | --- | --- | --- |
| Chai Tapri | Adrak Masala Chai | Crush ginger | Boil chai | Pour in kulhad |
| Chai Tapri | Warm Bun Maska | Slice soft bun | Toast golden | Slather maska |
| Chai Tapri | Gajar Ka Halwa | Grate carrots | Simmer in ghee | Top with nuts |
| Winter Bakery | Peppermint cocoa | Pick a mug | Pour cocoa | Marshmallows |
| Winter Bakery | Snowberry waffle | Pour batter | Cook golden | Add berries |
| Winter Bakery | Cinnamon gingerbread | Cut the dough | Bake | Ice it |
| Winter Bakery | Roasted chestnuts | Score shells | Roast | Paper cone |
| Winter Bakery | Spiced apple cider | Pick a glass | Simmer cider | Add cinnamon |

The middle step is the cook/timing step. On a pointer or touch screen, press and hold it, then release. A hold between 0.65 and 0.95 seconds earns the perfect-cook bonus; keyboard-generated clicks and other non-pointer activations advance the step without a hold. Upgrades can change preparation speed and customer patience. Once all three steps are complete, serve the guest; a serving action may be followed by **Sprinkle Magic** when available.

### Rewards, combos, and daily goals

Successful service earns coins. Guest mood can add tips, a perfect middle-step hold adds a bonus, and the fairy-lights upgrade adds coins to each order. Consecutive successful orders raise the combo; the displayed reward multiplier caps at x5. A combo break resets the streak. The shift summary separates base coins, tips, perfect bonuses, goal chest, today’s total, and the purse.

Daily goals alternate by day: odd days ask for a target number of served guests; even days ask for a target best combo. Goals scale with day up to their configured caps. Completing the goal opens a +30 coin chest and lights the snow-fort lanterns. The target and progress are visible during the shift. Village Rush speeds up arrivals in the last 20 seconds; serving four guests during that rush unlocks **Rush Hour Hero**.

There are four persistent badges: **Combo Master** (reach x5), **Santa’s Favorite** (finish three Santa orders), **Purr-fect Host** (pet the cat five times), and **Rush Hour Hero** (serve four guests in one rush). The opening screen shows a lifetime-coin rank: Novice Baker, Hearth Keeper, or Winter Legend. Your rank is based on lifetime coins, not the current purse.

### Jalebi, village details, and small interactions

Maa’s jalebi is a separate pointer-drawn batch activity. Trace the circular path around the kadhai before its four-second timer ends. A full turn produces a crispy batch with a larger reward; completed batches can be delivered to a waiting guest. The village also includes Chotu’s animated kite, a snow-fort, passing toy train, sleeping cat, snowman, family reactions, and visiting woodland guests. Petting the cat contributes to its badge. Decorations bought between days can change the scene or family wardrobe.

### Shop: permanent upgrades and decor

Use coins in the between-day shop. Gameplay upgrades are permanent purchases and can only be bought once:

| Upgrade | Cost | Effect |
| --- | ---: | --- |
| Turbo Griddle & Oven | 60 | Instant prep and faster cooking |
| Festive Fairy Lights | 90 | +5 coins on every order |
| Peppermint Whip | 70 | Customers wait longer |

Wardrobe and decor items are bought once and can be equipped again later. Berry coat & beret costs 40, Snow princess coat 75, Candy-cane pillars 50, and Frosty helper 85. The coat options change the family outfit; the pillars and helper change village decor. The shop labels each item Owned, Equip, or Equipped and disables purchases you cannot yet afford.

### Family Letters: collecting and reading notes

Open **Family Letters** from the envelope button. The journal shows all eight possible notes, a collected/total count, colored progress dots, and sealed-envelope placeholders for notes that have not arrived. Notes are persistent keepsakes and are saved with your browser progress.

Letters are chance-based rewards from serving guests with high remaining mood. Be kind and quick: a happy guest may leave one of the notes. The eight notes are **A warm welcome** (A traveler passing through), **Snow day joy** (Little Tara), **A taste of home** (Mrs. Mehra), **After a long shift** (The night watchman), **Sweet memories** (The school children), **Kindness remembered** (Old Bina Aunty), **A brave hello** (A shy little visitor), and **With love** (The whole valley). The journal’s count and progress dots show what has arrived; uncollected notes remain sealed.

### Capture a Winter Memory: postcard studio

Select the camera button to open **Craft Your Winter Postcard**. The game pauses while the studio is open and resumes in its previous pause state when closed. The studio captures the current village canvas for the card front and places it inside a designed, printable-looking postcard.

Customize the card with four stamp/theme treatments: **Golden Hour**, **Snowfall Memories**, **Little Diya Wishes**, or **Moonlit Winter**. Set a sender (up to 28 characters), choose a recipient (My Family, A Best Friend, Someone I Miss, Myself, or Custom name), and enter a custom recipient (up to 36 characters) when selected. Choose a comfort tag—Adrak Masala Chai, Crispy Jalebi, Warm Cocoa, or Snowy Stargazing—and edit the dedication. **Write a little wish for me** fills the dedication with a generated wish. Any collected visitor note in **Best visitor notes** can be selected to use its text as the dedication.

The live preview shows the illustrated front and back; use **Flip to the back** / **Turn to the front** to inspect both sides. A long dedication is wrapped across the card, with the opening lines on the front and the full text on the reverse. Mouse movement gives the preview a subtle tilt where motion is allowed. Choose **Download Keepsake Postcard** to download the displayed front as `winter-hearth-postcard.png`, rendered at 2400×1600 pixels. The export includes the scene and current customization. If a browser blocks or fails the download, the studio displays a retry message.

### Sound and accessibility

The sound button toggles generated browser audio. The gramophone cycles through **Pahadi Santoor**, **Rain & Fireplace**, and **Sleigh & Tabla**. Sound is synthesized with Web Audio rather than bundled recordings; browser interaction may be needed before audio starts. The game respects reduced-motion preferences for selected ambient and postcard preview animations. HUD and dialog buttons include accessible labels, and dialogs can be closed with Escape.

### Saving and reset behavior

Progress is stored locally in the browser under `winter-hearth-save-v1`: purse, day, purchased upgrades and decor, outfit selections, badges, lifetime service counts, and collected letter IDs. It is not a server account and does not automatically sync between browsers or devices. Active shift timers and a full in-progress shift are not saved as a resumable session. Invalid or unavailable browser storage falls back to a fresh bank. Use the opening screen’s two-step **Reset progress** control to clear the local game progress.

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
