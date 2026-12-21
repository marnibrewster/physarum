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


# Template
## Today's date, ex: 2026-12-20

**Goal:** What I set out to do.
**What I asked for help with:** The question in my own words.
**What I ran:** The commands, by file name.
**Result:** The outcome.
**Roadblocks:** What went wrong and how it was fixed.
**What I learned / decided:** Link to the NOTES.md decision if there is one.
**Next:** The one thing to do next session.
