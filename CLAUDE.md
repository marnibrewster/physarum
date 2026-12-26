# Physarum

What would a slime mold build for Philadelphia? This project has three parts that use the same map:

1. **The living organism.** *Physarum polycephalum* grown on agar cast in the shape of Philadelphia, with oats as food at station clusters and the rivers as barriers. Time-lapse photos.
2. **The simulation.** An agent-based Physarum model (Jones 2010), first on the CPU, then on the GPU with WebGPU compute shaders. Later, Tero's flow model on a graph.
3. **Physical prints and a shared page.** Cyanotypes and relief prints from the networks, plus an interactive web page. Possibly a talk at the Philadelphia data visualization meetup (I gave one there before).

It can grow in many directions. It's a direction to wander in, not a plan to finish: any one piece is worth doing alone.

## Why this project exists

- Curiosity first: communication in nature, interconnectedness, networks (mycelium, neural networks), space and time. I want to make things I like looking at, that don't add to visual overwhelm.
- A stretch: GPU computing (compute shaders, not UI), physics simulation, and math I haven't used in a long time.
- Something physical and something to share online.
- Related project: `~/indego-trip-planner` (Indego bike share data, the explorer and replay apps). Its station positions (`replay/out/stations.geojson`) and trip counts can become food points later.

## About me

- Senior frontend engineer at a mapping company: comfortable with TypeScript, Vite, maps, GeoJSON, cartography.
- Degree in physics with a minor in fine art, 16 years ago: holography, photography, linear algebra, electronics, printmaking. Casting experience from art school. Grew shiitake mushrooms. Ran a children's clothing business (upcycled and organic fibers) for 8 years.
- The math is rusty. Explain new ideas as intuition first, then the formula, then where it lives in the code, and remind me of things I once knew.

## How to work with me

- **I'm exploring before committing.** When I'm asking questions, answer them and suggest further questions I might ask. Don't push me to start or ask where I want to start.
- **Ask before doing hands-on work**: installing tools, creating or changing code files, running builds. I want to type and run things myself to learn. Give one step at a time, say what it's for, and let me hit errors before explaining them. Routine doc updates I ask for are fine to just do.
- Use real file names in commands, or say clearly when something is a placeholder.
- Keep sessions small and suggest a stopping point. Getting overwhelmed is a real risk, and the holidays are busy.
- Each session gets an entry in JOURNAL.md (template at the bottom). Decisions go in NOTES.md, one line each. Offer a draft journal entry at the end of a session.
- Be honest about limits: say when something is a provocation rather than a finding.

## Rules

- **A simulated network is a model, never observed riding or real routes.** Label it that way everywhere (page, prints, talk). The same goes for the organism's network: it shows what a slime mold builds, not what people need.
- Never present invented data as real.

## Repo layout

- Vite 8 + TypeScript (`vanilla-ts` template, no framework). `npm run dev` starts the dev server (port 5173, or the next free one). `index.html` loads `src/main.ts`; the starter code is gone (`public/icons.svg` is a leftover).
- `src/main.ts` (2026-12-26): a 400×300 canvas with the outline of Philadelphia, 2,000 agents, and a trail map (`Float32Array`, one number per pixel). `project()` turns longitude and latitude into canvas x and y. `land` (1 or 0 per pixel) is the city minus the Schuylkill and Delaware; agents start on land and can't leave it, and there are no bridges yet. `loop()` runs `step()` three times per animation frame, then draws the rivers, the outline and the food (pink squares) on top. Each step: agents sense trail plus food scent (ahead, left, right), turn toward the strongest, move and deposit; then `feed()` adds trail at the food points, the trail diffuses (`diffuse()`, 3×3 average) and decays, and the trail (not the agents) is drawn with `ImageData`. `scent` is a fixed map that fades with straight-line distance from the food, ignoring water. The three food points are placeholders left from the triangle test, all east of the Schuylkill; what the food represents is still open. The network keeps merging into fewer lines and usually drops a food (see NOTES.md, 2026-12-25).
- `src/city-limits.json`, `src/rivers.json`: GeoJSON from the City of Philadelphia, named `.json` so Vite can import them. Sources in NOTES.md (MAP, 2026-12-26).
- `captures/`: short screen recordings of each visible stage, named `YYYY-MM-DD-what-it-shows.mov`: `2026-12-21-dots` (moving agents, no trail), `2026-12-21-comets` (fading trail, no sensing), `2026-12-23-network` (agents follow the trail), `2026-12-23-diffuse` (the same, with diffusion), `2026-12-24-food` (two food points with scent, sped up about 3×), `2026-12-25-triangle` (three foods, walls at the canvas edges), `2026-12-26-map` (Philadelphia with rivers as walls, three foods). JOURNAL.md entries say which recording goes with which session.
- Plan: a CPU version on a 2D canvas first, then the same model in WebGPU.
- I write React + TypeScript every day; vanilla DOM and canvas (immediate mode) are new to me, so explain them by contrast with React where it helps.

## Background reading (in NOTES.md too)

- Jeff Jones (2010), "Characteristics of pattern formation and evolution in approximations of Physarum transport networks": the agent model (sense, rotate, move, deposit; trail diffuses and decays).
- Tero et al. (2010), "Rules for biologically inspired adaptive network design" (Science): real Physarum and the Tokyo rail network; the flow model; cost, efficiency and fault tolerance as measures.
- Andrew Adamatzky, "Bioevaluation of World Transport Networks": agar cut to a country's outline, oats at cities.
- Bebber, Fricker et al. (2007), "Biological solutions to transport network design": fungal mycelium networks measured the same way.
