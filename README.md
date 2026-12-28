# Storybook Winter Hearth

Storybook Winter Hearth is a browser game about running a winter food stall, serving guests, and collecting small memories. The game is built with React, Vite, CSS, and a Canvas 2D renderer. It has four locations: Snowy Twilight Village, Himalayan Heritage Railway Station, Frozen Dal Lake Shikara Market, and Royal Kashmiri Houseboat Interior.

This README is both a player guide and a source walkthrough. The code guide follows the path from browser startup through React, the game engine, rendering, input, persistence, and build tools.

## Contents

- [Play](#play)
- [Game systems](#game-systems)
- [Architecture at a glance](#architecture-at-a-glance)
- [Source code guide](#source-code-guide)
- [Responsive layout](#responsive-layout)
- [Saved progress](#saved-progress)
- [Development](#development)
- [Deployment](#deployment)

## Play

Start a shift from the title card. The game runs in the browser and does not require an account, backend, or environment variables.

### Serving an order

1. Tap or click a waiting guest to select their order.
2. Read the recipe and complete its three steps in order.
3. Hold the middle step for 0.65 to 0.95 seconds for a perfect cook. Keyboard activation advances the step without a hold timer.
4. Serve the finished order before the guest's patience runs out.
5. When available, Sprinkle Magic adds a bonus.

Orders can use the chai tapri or winter bakery. The houseboat world presents its own single counter and recipes.

### Jalebi activity

Trace a circular path around the kadhai before its timer expires. A complete turn makes a crispy batch worth more. Tap a waiting guest to deliver a finished batch. The Seasoned Brass Jalebi Kadhai upgrade increases the timer from four to 5.5 seconds.

### Shifts and rewards

Odd-numbered days ask you to serve a target number of guests. Even-numbered days ask you to reach a target combo. Completing the goal awards 30 coins. Goals rise with the day until reaching their configured caps.

Order rewards can include the base value, combo bonus, tips, upgrade bonuses, world bonus, and perfect-cook or rush bonuses. Combo rewards cap at x5. Guests lose patience over time; the Peppermint Whip upgrade and some companions slow that loss. During the final 20 seconds, arrivals speed up and rush tips are doubled. Serving four guests during that rush earns Rush Hour Hero.

At shift end, the summary shows stars, guest count, goal result, earnings, best combo, purse, and badge progress. The shop and world selector are available between shifts. The shop pauses an active shift while open.

### Recipe catalog

The recipe book includes 22 recipes and lifetime served counts.

| Station | Recipe | Steps |
| --- | --- | --- |
| Chai Tapri | Adrak Masala Chai | Crush ginger · Boil chai · Pour in kulhad |
| Chai Tapri | Warm Bun Maska | Slice soft bun · Toast golden · Slather maska |
| Chai Tapri | Gajar Ka Halwa | Grate carrots · Simmer in ghee · Top with nuts |
| Chai Tapri | Kashmiri Kesar Kahwa | Infuse saffron & green tea · Steep in samovar · Top with almond slivers |
| Chai Tapri | Roasted Til-Gud Ladoo | Toast white sesame · Melt organic jaggery · Roll warm ladoos |
| Chai Tapri | Kesari Badam Doodh | Crush almonds & cardamom · Simmer saffron milk · Top with rose petals |
| Chai Tapri | Shakarkandi Chaat | Dice roasted sweet potato · Toss on hot tawa · Squeeze lime & chaat masala |
| Chai Tapri | Gur-Adrak Kadha | Grate organic jaggery · Boil tulsi & black pepper · Strain into clay cup |
| Chai Tapri | Malai Makhan Toast | Slice milk bread · Toast on iron tawa · Dollop saffron malai |
| Chai Tapri | Pahadi Ginger-Lemon Tea | Slice fresh ginger · Steep mountain tea · Swirl wildflower honey |
| Winter Bakery | Peppermint cocoa | Pick a mug · Pour cocoa · Marshmallows |
| Winter Bakery | Snowberry waffle | Pour batter · Cook golden · Add berries |
| Winter Bakery | Cinnamon gingerbread | Cut the dough · Bake · Ice it |
| Winter Bakery | Roasted chestnuts | Score shells · Roast · Paper cone |
| Winter Bakery | Spiced apple cider | Pick a glass · Simmer cider · Add cinnamon |
| Winter Bakery | Hot Mulled Plum Juice | Crush winter plums · Simmer with cloves · Garnish with orange peel |
| Winter Bakery | Spiced Fig & Walnut Tart | Press butter crust · Bake golden · Drizzle wild honey |
| Winter Bakery | Cardamom & Orange Brioche Knot | Twist spiced dough · Bake golden brown · Brush citrus glaze |
| Winter Bakery | Warm Gingerbread & Chai Tart | Press spiced crust · Bake crisp shell · Pipe vanilla star |
| Winter Bakery | Snow-Dusted Cinnamon Palmiers | Fold puff pastry · Caramelize sugar crust · Dust powdered snow |
| Winter Bakery | Spiced Pear & Clove Galette | Fan sliced pears · Bake rustic crust · Drizzle warm caramel |
| Winter Bakery | Blackberry & Star-Anise Hand Pie | Spoon berry filling · Crimp lattice crust · Brush egg-wash shine |

## Game systems

### Worlds

World definitions live in `src/game/worldsData.js`. Village is initially available. The station costs 500 coins, Dal Lake costs 1,500, and the houseboat costs 3,500. Each world can define an order bonus, patience multiplier, letter multiplier, and display accent. Purchases and active location are saved with other progress.

| World | Main scene | World bonus |
| --- | --- | --- |
| Snowy Twilight Village | Family stalls, village houses, snow-fort, and train | None |
| Himalayan Heritage Railway Station | Mountain railway platform and steam train | +3 coins per served guest |
| Frozen Dal Lake Shikara Market | Shikara market and lake | +5 coins per order; 1.5x Family Letter chance |
| Royal Kashmiri Houseboat Interior | Walnut salon, lake window, counter, and guests | +8 coins; 15% more guest patience |

Worlds can be selected between shifts. Recipes, purchased upgrades, outfits, decor, toys, and companions travel with the player.

### Upgrades and collections

The shop has six station upgrades, outfits, decor, companions, and interactive toys. Upgrades are bought once; collection items can be equipped and unequipped after purchase. Up to two companions can be equipped at once.

Companions are Snowy Red Panda, Fluffy Pahadi Pup, Lantern Barn Owl, and Cinnamon Arctic Fox. Their perks affect goal coins, patience, Family Letter odds, or crispy jalebi rewards. The four toys are Glowing Brass Samovar, Himalayan Temple Wind Chimes, Chotu's Mini Snowball Launcher, and Festival Wish Lantern Basket. Each has a tap interaction and cooldown during a shift.

Four persistent badges track Combo Master, Santa's Favorite, Purr-fect Host, and Rush Hour Hero. Lifetime coin ranks are Novice Baker, Hearth Keeper, and Winter Legend. Item costs and full descriptions are defined in `src/game/cosmeticsData.js` and shown by the shop UI.

### Village activities and memories

Ambient details include Chotu's kite and snow-fort, a passing toy train, a cat, seasonal visitors, family reactions, and scene decorations. The player can tap some details for small rewards or reactions. Equipped toys add more interactions.

Happy guests may leave one of eight collectible Family Letters: A warm welcome, Snow day joy, A taste of home, After a long shift, Sweet memories, Kindness remembered, A brave hello, and With love. The envelope journal shows collected letters.

Craft Your Winter Postcard captures the displayed scene and lets the player choose one of four visual themes, a sender, recipient, comfort tag, and dedication. A collected letter can be reused as the dedication. The studio pauses the game and exports the displayed postcard front to a 2400 × 1600 PNG named `winter-hearth-postcard.png`.

### Audio and accessibility

Audio is generated in the browser with Web Audio. The sound control toggles audio. The gramophone cycles through Pahadi Santoor, Rain & Fireplace, and Sleigh & Tabla. Cooking, pouring, bells, and toy interactions have generated sound effects. Browsers may require a user interaction before audio can start.

Interactive controls use buttons and accessible labels where practical. Escape closes supported dialogs. Selected animations respect `prefers-reduced-motion`.

## Architecture at a glance

```text
index.html
  └─ src/main.jsx
      ├─ src/index.css
      └─ src/App.jsx
          └─ src/StorybookWinterHearth.jsx
              ├─ React HUD, cooking panel, and dialogs
              └─ src/game/useGameEngine.js
                  ├─ input, simulation, save state, and audio
                  └─ src/game/renderWorld.js
                      ├─ village renderer
                      ├─ station renderer
                      ├─ Dal Lake renderer
                      └─ houseboat renderer
```

The React component owns visible controls and modal state. `useGameEngine` owns the mutable, high-frequency simulation and publishes UI snapshots. Rendering happens on Canvas 2D so animation does not require a React render on every frame. Static scene layers use offscreen canvases and are rebuilt when the canvas or active world is resized or changed.

## Source code guide

### Application entry and user interface

| File | What it does |
| --- | --- |
| `index.html` | Browser document. Sets page title, viewport, theme color, description, favicon, root mount node, and module entry. |
| `src/main.jsx` | Imports global CSS, creates the React root, and renders `App` inside `StrictMode`. |
| `src/App.jsx` | Small root component that renders the game screen. |
| `src/StorybookWinterHearth.jsx` | Main screen and UI coordinator. It reads engine snapshots, renders HUD and cooking controls, handles pointer-hold timing, and opens or closes the recipe book, shop, letters, and postcard studio. It also manages title and end-of-day cards. |
| `src/index.css` | Tailwind import, document sizing, game surface sizing, and responsive rules for the HUD, goal/music labels, and cooking panel. |
| `src/App.css` | Legacy Vite starter stylesheet. The game does not import this file; current game styling is in `src/index.css`, utility classes, and inline component styles. |

The screen passes a canvas ref to `useGameEngine`. The engine returns a UI snapshot and an API ref. React uses the snapshot for text and button state; event handlers call the API for game actions.

### Simulation, configuration, and persistence

| File | What it does |
| --- | --- |
| `src/game/useGameEngine.js` | Main game engine hook. Creates mutable game and bank state, updates the order queue and timers, handles pointer input, awards rewards, updates goals and badges, saves progress, resizes the canvas, and runs the animation loop. It calls the renderer with the current world and state. |
| `src/game/constants.js` | Shared game data and tuning values: all recipes, upgrades, station slots, animation constants, skies, daily goals, badges, letters, save key/version, default bank, and save migration/loading helpers. |
| `src/game/engineMath.js` | Small deterministic helpers for advancing recipe steps, resetting active orders, combo rewards, goal progress, and perfect-hold windows. Kept separate so behavior can be reasoned about and covered by tests. |
| `src/game/worldsData.js` | World catalog, world lookup, world-save normalization, and coin bonus lookup. |
| `src/game/cosmeticsData.js` | Outfit, decor, companion, and toy catalog. Also normalizes equipment, applies old item aliases during saves, limits companions, and handles purchase/equip toggles. |
| `src/game/audio.js` | Web Audio setup, generated sound effects, mute state, world ambience scheduling, and disposal when the engine unmounts. |

The engine stores frequently changing values in mutable objects to avoid rerendering the entire React tree for every animation frame. It calls its UI sync function when values needed by visible controls change. The frame loop clamps elapsed time to avoid large simulation jumps after a background tab resumes.

### Engine lifecycle and UI-to-game flow

`useGameEngine` receives the React canvas ref and the sound-state setter. On mount it creates the canvas contexts, loads the saved bank, creates a new shift state, installs pointer and resize listeners, and starts a `requestAnimationFrame` loop. On unmount it cancels that loop, disconnects `ResizeObserver`, removes listeners, and disposes the audio engine.

The `api.current` object is the boundary from React controls into the simulation:

| Action | Effect |
| --- | --- |
| `start()` | Starts a shift or advances the day after the end screen. |
| `step(perfect)` | Advances the selected recipe or serves a completed order. A boolean or elapsed hold duration can be supplied. |
| `sprinkle()` | Starts the short magic action after the recipe is ready. |
| `buy(id, cost)` | Purchases a one-time upgrade and refreshes the displayed bank. |
| `decor(id)` | Buys or toggles an outfit, decoration, companion, or toy. |
| `unlockWorld(id)` | Spends coins to unlock a world. |
| `selectWorld(id)` | Changes to an unlocked world between shifts and rebuilds its static canvas. |
| `mute()` | Toggles generated audio. |
| `pause(on)` / `isPaused()` | Pauses or reads pause state for modal flows. |
| `lettersSeen()` | Clears the new-letter notification after the journal is viewed. |
| `exportPostcard(options)` | Loads the postcard exporter and passes the current scene and game state. |
| `reset()` | Removes the local save and restores a fresh bank and shift state. |

For a normal frame, the engine caps rendering to about 30 frames per second, calculates a bounded delta time, and skips simulation time while paused. During a shift it updates timers, guest arrivals and patience, active cooking, jalebi, temporary effects, and rewards. It periodically publishes a compact React snapshot. It then draws the active world background, static canvas layer, characters and queue, foreground counters and effects, and finally leaves the HTML controls above the canvas. The special-world renderer order is selected through `drawWorldStaticBackground` and `drawWorldDynamicBackground` in `renderWorld.js`.

Pointer input is converted from CSS pixels into scene coordinates using the current canvas rectangle, scale, and offsets. The handler checks special clickable objects and world-specific interactions before checking guests. This keeps touch and mouse input aligned with the rendered scene after resize. The React cooking panel uses pointer capture for its timed middle step; releasing the pointer reports the elapsed duration through `step()`.

### Save lifecycle

`loadBank()` reads the save key and parses JSON. `migrateBank()` merges the save with current defaults and normalizes upgrades, owned items, badges, served counts, and letters. `normalizeWorldSave()` filters invalid world IDs and prevents a locked world from being active. The engine serializes the bank when persistent values change and avoids writing the same JSON repeatedly. If browser storage throws or contains invalid JSON, play continues with a fresh bank.

### Canvas building blocks and renderers

| File | What it draws or provides |
| --- | --- |
| `src/game/canvasPrimitives.js` | Reusable Canvas 2D shapes, gradients, glowing effects, snow caps, bows, and staged food illustrations. |
| `src/game/renderWorld.js` | Shared rendering entry points. Routes static and animated backgrounds to the active world and contains village background, sky, clouds, hills, and village-life drawing. |
| `src/game/renderCharacters.js` | Family members, villagers, guests, pets, and character reactions/animations. |
| `src/game/renderStationWorld.js` | Static and animated layers for the Himalayan railway station scene. |
| `src/game/renderDalLakeWorld.js` | Static and animated layers for the lake market and shikara scene. |
| `src/game/renderHouseboatInteriorWorld.js` | Static and animated Royal Kashmiri Houseboat Interior: carved walnut walls, ceiling, arched lake window, water and boats, lighting, counter, shelves, nook, and foreground details. It caches expensive static artwork and redraws the moving lake/weather layer. |
| `src/game/cosmetics.js` | Canvas rendering for equipped village decorations. |

The engine computes a scale and offset from the canvas dimensions and passes those values into the renderer. World renderers paint in scene coordinates; the engine applies the viewport transform. The houseboat renderer also has a mobile-specific scene fit so its taller interior uses the available phone display more effectively.

### React components

| File | What it does |
| --- | --- |
| `src/components/FoodIcon.jsx` | Draws a small canvas icon for the current food and recipe stage. |
| `src/components/WorldSelector.jsx` | Displays world cards, unlock costs, current location, and world travel controls. |
| `src/components/ShopModal.jsx` | Shop interface for upgrades, outfits, decor, companions, and toys. Calls engine callbacks for purchases and equipment changes. |
| `src/components/RecipeModal.jsx` | Recipe book, recipe steps, and lifetime served counts. |
| `src/components/LettersModal.jsx` | Journal view for collected Family Letters. |
| `src/components/PostcardStudio.jsx` | Postcard form, scene preview, theme selection, reverse preview, and export action. |
| `src/components/HearthErrorBoundary.jsx` | Catches render-time React errors and shows a recovery interface instead of an empty screen. |

Large modal components are loaded with `React.lazy` from the main screen so they do not all need to be in the initial JavaScript chunk.

### Export, tests, and public assets

| File or directory | What it contains |
| --- | --- |
| `src/game/postcardExport.js` | Clones the postcard front SVG, renders it to a 2400 × 1600 canvas, and downloads a PNG. |
| `src/game/__tests__/gameEngine.test.js` | Vitest tests for pure engine helpers and game behavior. |
| `public/favicon.svg` | Browser tab icon. |
| `public/icons.svg` | Public SVG icon asset. |
| `src/assets/hero.png` | Source image asset retained in the repository; it is not part of the primary canvas game render path. |
| `src/assets/react.svg`, `src/assets/vite.svg` | Starter template assets retained in the repository; not used by the current game screen. |

### Project and tool configuration

| File | What it configures |
| --- | --- |
| `package.json` | Project scripts and React, Vite, Tailwind, ESLint, and Vitest dependencies. |
| `package-lock.json` | Exact npm dependency tree used for repeatable installs. Keep this file committed. |
| `vite.config.js` | Vite React and Tailwind plugins and production treeshaking. |
| `eslint.config.js` | ESLint JavaScript, React Hooks, and React Refresh rules. Ignores the production output directory. |
| `vercel.json` | Vercel deployment/routing configuration. |
| `.gitignore` | Excludes installed dependencies, generated output, coverage, machine-local settings, logs, editor state, and local screenshots. |
| `LICENSE` | Repository license text. |

## Responsive layout

The game surface uses the dynamic viewport height (`100dvh`) when supported. CSS breakpoints in `src/index.css` reflow the HUD, keep buttons touch-sized, constrain cooking controls, and reposition goal and music badges. At narrow widths, recipe steps use a three-column grid and text scales with the viewport. At short heights, the cooking panel has a smaller minimum height.

Canvas rendering is responsive independently of CSS. A `ResizeObserver` reads canvas dimensions, updates the backing canvas for device pixel ratio, calculates the world scale and offsets, and redraws static layers. Phone layout uses a dedicated houseboat scene scale and vertical placement.

## Saved progress

Progress is stored in browser `localStorage` under `winter-hearth-save-v1`. The saved bank includes coins, day, upgrades, owned and equipped items, badges, lifetime service counts, collected letter IDs, unlocked worlds, and active world. Saves are local to one browser and do not sync across devices. An active shift is not stored as a resumable session.

Save loading catches storage and JSON errors and falls back to a fresh bank. `migrateBank` merges defaults and validates saved collections, while `normalizeWorldSave` ensures the village remains available and the active world is unlocked. On the title screen, tap Reset progress twice to clear the local save.

## Development

### Requirements

- Node.js compatible with Vite 8
- npm

### Install and run

```bash
npm install
npm run dev
```

Vite prints the local URL. The main entry is `index.html`; Vite loads `src/main.jsx` as an ES module.

### Commands

```bash
npm run dev      # Start the local development server
npm run build    # Build the production site into dist/
npm run preview  # Serve the production build locally
npm run lint     # Run ESLint
npm test         # Run Vitest once
```

`dist/`, test coverage output, dependencies, and local environment files are ignored by Git. `.env.example` is intentionally allowed by `.gitignore` if a future contributor wants to document non-secret configuration; this app currently needs no environment variables.

### Adding or changing a recipe

1. Add the recipe object to `RECIPES` in `src/game/constants.js`, with an ID, station, display name, and three labels.
2. If it needs special reward or serving behavior, update the relevant engine path in `src/game/useGameEngine.js` and keep the behavior aligned with the station rules.
3. Add stage-specific food drawing in `src/game/canvasPrimitives.js` if the existing generic icon does not fit.
4. Check the recipe book and cooking panel in `src/components/RecipeModal.jsx` and `src/StorybookWinterHearth.jsx`.
5. Add or update focused cases in `src/game/__tests__/gameEngine.test.js` for pure helper behavior.

### Adding or changing a world

1. Add world metadata in `src/game/worldsData.js`.
2. Add the world's static and dynamic drawing functions in a renderer module under `src/game/`.
3. Route both functions in `src/game/renderWorld.js`.
4. Update world-specific engine behavior or touch coordinates in `src/game/useGameEngine.js` only where the new scene needs it.
5. Add its preview to `src/components/WorldSelector.jsx` and test switching, save normalization, and phone sizing.

## Deployment

Import the repository into Vercel and use `npm run build` as the build command and `dist` as the output directory. No backend or environment variables are required. With the Vercel CLI after linking:

```bash
npx vercel
npx vercel --prod
```
