## 2026-12-20: Choosing the project, setting up the repo

**Goal:** Find something to make that I'd actually enjoy, after the Indego replay was done and running by itself.
**What I asked for help with:** Ideas adjacent to my interests that would push me. Turned down an e-ink station display and an e-ink map; picked Physarum (slime mold) networks over Philadelphia, with a radio telescope as the runner-up.
**What I ran:**
```
npm create vite@latest physarum -- --template vanilla-ts
npm install
npm run dev
```
then `git init`, a first commit, and a push to `github.com/marnibrewster/physarum`.
**Result:**
- The project has three parts on the same map: the living organism on agar shaped like Philadelphia, a simulation (CPU, then WebGPU), and prints plus a web page.
- No one seems to have done this for Philadelphia.
- Repo set up with the Vite starter code.
**Roadblocks:** The whole arc felt like a PhD thesis. Each piece alone is small (a classroom dish of slime mold, a weekend simulation sketch, an afternoon cyanotype); the thesis part is only the claims, and those are optional.
**What I learned / decided:** (see NOTES.md, 2026-12-20)
- What the food represents is the main decision: it sets the question the network answers.
- Free-space map with bridges vs the street graph are two different experiments, and comparing them could be a finding.
- A silicone mold shapes the agar better than cutting, and repeats exactly between runs.
- Why a GPU: the same small step for every agent and every pixel, at a scale the CPU can't keep smooth.
**Next:** Clear out the starter code and draw something on a canvas: the first piece of the CPU simulation.

## 2026-12-21: Starter code out, first moving dots

**Goal:** Clear out the Vite starter code and draw on a canvas.
**What I asked for help with:** One step at a time from an empty page to moving dots, plus what the canvas model is after years of React.
**What I ran:** Deleted `src/counter.ts`, `src/style.css` and `src/assets/`; rewrote `src/main.ts` by hand; `npm run dev` the whole time.
**Result:**
- A 400×300 canvas with a dark background.
- 2,000 agents stored as `{ x, y, heading }` objects with random positions and random headings.
- A `requestAnimationFrame` loop: each frame clears the canvas, moves every agent one step along its heading, and draws it as one pixel. The dots spread out and drift off the edges.
**Roadblocks:**
- The y step used `cos` instead of `sin`, so everything moved along the diagonal.
- Starting from the MDN example, position was computed from elapsed time instead of stepped from the current state, and the new position was never saved back to the agent.
- Clearing the canvas made everything disappear: inside the loop it wiped each dot; after the loop it wiped all of them before the browser showed the frame; and the dark `fillStyle` stayed set, so dots were drawn dark on dark. Fix: clear once at the top of the frame, then set the dot color, then draw.
**What I learned / decided:** (see NOTES.md, 2026-12-21)
- Canvas is immediate mode: it forgets what was drawn. Each frame, repaint everything, in order, like layers. The browser shows only what's left when the frame function ends.
- `fillStyle` is a pen that stays set until changed.
- Canvas origin is top-left and y points down, so positive angles turn clockwise on screen.
- Fractional positions draw blurry (anti-aliasing). Keep the real position in the state and `Math.floor` only when drawing; flooring the stored value stops slow agents from moving.
- Stepping forward from the current state (Euler's method) instead of a formula for position at time t, because Physarum agents decide each turn from what they sense.
- Unit circle: a step of length `speed` at angle θ is (cos θ, sin θ) × speed; angles in radians.
- Questions for later: seeded random numbers for fair comparisons between runs; typed arrays (`Float32Array`) instead of objects, for the GPU.
**Next:** Wrap the agents around the edges (leave on the right, come back on the left). Small cleanup first: `start`, `shift` and the commented-out `if` in `step` no longer do anything, and the dot color can be set once before the loop.

## 2026-12-21 (second session): Edge wrapping and the trail map

**Goal:** Keep the dots on the canvas, then start the trail map.
**What I asked for help with:** Wrapping at the edges, starting the trail map, what "sum of trail" means, and whether the lines on screen are the memory of where the dots were drawn (yes).
**What I ran:** Edited `src/main.ts` by hand with `npm run dev` running; committed the wrapping.
**Result:**
- Agents that leave one edge come back on the opposite one.
- `trail`: a `Float32Array` with one number per pixel. Each agent adds 1 to the cell under it every frame.
- The screen now shows the trail, not the dots: each trail number becomes a gray pixel through `ImageData`.
- Every cell keeps 95% of its value each frame, so each agent looks like a comet with a fading tail.
**Roadblocks:** The check on the trail total logged 60 at "frame" 60 instead of 120,000. The frame counter was inside the agent loop, so it counted deposits, not frames. Moved below the loop, it grew by exactly 2,000 per frame, so no deposits were being lost.
**What I learned / decided:** (see NOTES.md, 2026-12-21)
- A grid can be stored as one long row of numbers: `index = y * width + x`.
- `ImageData` holds four numbers per pixel (red, green, blue, alpha), so trail cell `i` starts at `i * 4`.
- Without decay the canvas washes out to white. With decay the total levels off where the loss matches the gain.
- The trail is the agents' shared memory. They write to it but don't read it yet.
**Next:** Sensing: each agent looks at the trail ahead, ahead-left and ahead-right, and turns toward the strongest. Small cleanup first: the "Clear the canvas" comment in `step` and the four drawing lines near the top of `src/main.ts` are left over from the dots.
**Recordings:** `captures/2026-12-21-dots.mov` (the moving dots, before the trail), `captures/2026-12-21-comets.mov` (the fading trail, before sensing).

## 2026-12-23: Sensing, and the first network

**Goal:** Ease back in after two days, then let the agents read the trail.
**What I asked for help with:** Whether the finished app runs forever, whether agents go toward the strongest trail, and whether real Physarum behaves the same way as the model.
**What I ran:** Edited `src/main.ts` by hand with `npm run dev` running, in two steps: first `sense()` with the readings logged for one agent, then the turning.
**Result:**
- Each agent reads the trail at three points 9 pixels out: ahead-left, ahead and ahead-right (45° apart). It turns 45° toward the strongest, or keeps going if ahead is strongest or tied.
- The straight comets are gone: the agents now form a connected network, with no food, map or plan.
**Roadblocks:** None in the code.
**What I learned / decided:** (see NOTES.md, 2026-12-23)
- The order each frame is look, turn, move, deposit, then decay.
- The app has no finished state: the trail has to be refreshed constantly or it fades. I choose when to stop it (a frozen frame for a print, a pause button for the page, the same number of frames for a comparison).
- The real organism is not a copy of the model. It is one cell made of tubes with fluid pulsing through them, not separate agents, and it tends to avoid its own slime trail. What the two share is local rules, no leader, and used paths growing stronger.
**Next:** Diffusion: spread each trail cell a little into its neighbors, the last missing piece of the basic Jones model. Before that, maybe just play with the numbers (sensor distance, angles, decay). Leftovers to delete: the "Clear the canvas" comment and the four drawing lines near the top of `src/main.ts`.
**Recordings:** `captures/2026-12-23-network.mov` (the network forming).

## 2026-12-23 (second session): Diffusion

**Goal:** Add diffusion, the last piece of the basic Jones model.
**What I asked for help with:** Starting diffusion.
**What I ran:** Edited `src/main.ts` by hand with `npm run dev` running.
**Result:**
- `diffuse()` runs once per frame, after the agents move and before the decay. Each trail cell moves part of the way toward the average of its 3×3 block.
- The veins look smoother.
- The core loop is complete: sense, turn, move, deposit, diffuse, decay.
**Roadblocks:** None.
**What I learned / decided:** (see NOTES.md, 2026-12-23)
- Diffusion needs a second array: read from the old trail and write to the new one, or later cells would average neighbors that had already changed.
- Nothing holds the network open yet, so it keeps merging into fewer lines. Food should give it fixed points to stay connected to.
**Next:** Food: fixed points that add trail every frame. Two points first, then a triangle. Will it build a triangle, or a Y that meets in the middle? Easy things to try before that: the number of agents, and feelers that reach 20 pixels instead of 9.
**Recordings:** `captures/2026-12-23-diffuse.mov` (smoother veins, with diffusion on).

## 2026-12-24: Food and scent

**Goal:** Give the network two food points and see whether it links them.
**What I asked for help with:** Starting on food, and how to speed up a screen recording.
**What I ran:** Edited `src/main.ts` by hand with `npm run dev` running.
**Result:**
- `feed()` adds trail at two food points every frame, 140 pixels apart. In my run, one food point kept a line attached and the other sat alone as a white dot.
- `scent`: a second map that is strong at the food and fades with distance. Agents now follow trail plus scent. It is worked out once, since the food doesn't move.
- The higher `scentStrength` was, the faster the network thinned to a single line ending at the food.
**Roadblocks:** Nothing broke, but the two points don't link reliably.
**What I learned / decided:** (see NOTES.md, 2026-12-24)
- An agent halfway between the foods knows nothing about them without scent: its feelers reach 9 pixels.
- Finding food and connecting food are different problems. Scent helps with the first and, when strong, seems to work against the second.
- No rule rewards an agent for connecting two foods. The real organism is one body with fluid flowing between them, which is what Tero's flow model describes.
**Next:** Move the two food points closer together (for example x = 170 and x = 230) and see whether links last longer. Then a triangle.
**Recordings:** `captures/2026-12-24-food.mov` (two food points with scent; sped up about 3×, from 30 seconds to 10, with `ffmpeg`). Both food points keep lines attached, but no direct line forms between them.

## 2026-12-25: Distance, a triangle, and walls

**Goal:** Find out whether distance decides if two food points link, then try three.
**What I asked for help with:** The next step, why a refresh lagged, how long to let a run go, and whether food can be too close as well as too far.
**What I ran:** Edited `src/main.ts` by hand with `npm run dev` running. Counted links over 5 reloads at each of three distances.
**Result:**
- `loop()` now runs `step()` three times per frame, so 20 seconds on screen is 3,600 steps, the same as a minute before.
- Two foods, linked after 20 seconds, my counts: 2 of 5 at 140 pixels apart, 4 of 5 at 60, 3 of 5 at 30. A separate scratch test of the same rules, 28 runs per distance: 6, 21 and 21 of 28.
- Three foods in a triangle with 60-pixel sides: left to run, it settles into one line joining two foods, with the third alone as a dot.
- Walls: agents can't leave the canvas, and feelers read -1 past an edge.
**Roadblocks:** The page froze on refresh. `loop` was defined and started inside `step`, so every step started another loop and the number of loops tripled every frame. Fix: move it below `step`.
**What I learned / decided:** (see NOTES.md, 2026-12-25)
- Too far is real. Too close was my guess from 3 of 5 against 4 of 5, but five runs is too few to tell those apart, and the larger test found no difference.
- There is no natural end to a run, so pick a time and use it every time.
- Wrapping edges aren't why a food gets dropped: it still happens with walls.
**Next:** Start on the map: more food points, in the shape of the Indego service area. Tero's flow model is the other direction, since it is built to keep foods connected.
**Recordings:** `captures/2026-12-25-triangle.mov` (three foods with walls: a web thins to one line joining two foods, with the third alone).

## 2026-12-26: Philadelphia on the canvas

**Goal:** Start the map: the city's outline, then the rivers.
**What I asked for help with:** Whether the project has to be about Indego (no, still open), whether to put it online now or wait for the map (wait), and the map one step at a time.
**What I ran:** Downloaded `src/city-limits.json` and `src/rivers.json` with `curl` (public City of Philadelphia data; addresses in NOTES.md). Edited `src/main.ts` by hand with `npm run dev` running.
**Result:**
- `project()` turns longitude and latitude into canvas x and y, and the outline of Philadelphia is drawn on top of the trail.
- `land`: one number per pixel, 1 for land and 0 for everything else. Agents start on land and can't leave it, and the trail doesn't spread past it.
- The Schuylkill and the Delaware are walls, with no bridges yet.
- The food points are pink squares. The three from the triangle all landed inside the city, east of the Schuylkill.
- West Philly, cut off and with no food, makes its own separate line along the river. East of the river, one line joins two foods and the third ends up alone, as before.
**Roadblocks:**
- The bounding box came out as `Infinity`: a maximum has to start at `-Infinity`.
- With nothing marking the food, I read the white lines as food and thought two of the points were west of the river. Hence the pink squares.
**What I learned / decided:** (see NOTES.md, 2026-12-26)
- A degree of longitude shrinks with the cosine of the latitude: about 0.77 at Philadelphia. The city's box is wider than tall in degrees, but taller than wide on the ground.
- Ask the slow question once per pixel at the start (is this land?), then look up the answer.
- `getImageData` is `putImageData` in reverse: draw a shape, then read its pixels.
- A white line doesn't mean food. Agents follow each other's trail with no food at all.
**Next:** Put one food point in West Philly (about 52nd and Market) and see whether scent pulls lines toward the river from both sides. Then decide whether scent should cross water, then add bridges.
**Recordings:** `captures/2026-12-26-map.mov` (the outline, rivers and three foods; the network thins to one line on each side of the Schuylkill, plus a lone food).


# Template
## Today's date, ex: 2026-12-20

**Goal:** What I set out to do.
**What I asked for help with:** The question in my own words.
**What I ran:** The commands, by file name.
**Result:** The outcome.
**Roadblocks:** What went wrong and how it was fixed.
**What I learned / decided:** Link to the NOTES.md decision if there is one.
**Next:** The one thing to do next session.
**Recordings:** Files in `captures/`, if the picture changed.
