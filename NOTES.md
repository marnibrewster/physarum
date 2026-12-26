# Decisions

One line each, newest at the bottom of each section.

### SIMULATION

- 2026-12-20: Agent model first (Jones 2010): each agent senses trail ahead/left/right, turns toward the strongest, moves, deposits; the trail map diffuses and decays every frame.
- 2026-12-20: CPU version first (plain TypeScript on a 2D canvas, a few thousand agents) to learn the model without a new technology in the way; then port to WebGPU compute shaders for density (hundreds of thousands to millions of agents), which the fine vein-like networks need.
- 2026-12-20: Vite + TypeScript, no framework: the app is one canvas and a loop. Types help later with GPU buffer sizes and byte offsets.
- 2026-12-20: Tero's flow model (tubes that thicken with flow, solved as a linear system on a graph Laplacian) comes later; it runs on the CPU, no GPU needed.
- 2026-12-21: Agents keep fractional positions; round to a pixel (`Math.floor`) only when drawing or depositing trail.
- 2026-12-21: Step the state each frame (Euler: position += direction × speed) rather than computing position from elapsed time; agents decide each turn from what they sense, so there's no formula for where they'll be.
- 2026-12-21: Each frame: clear once, then update and draw every agent. Physarum will later split this into "all agents move" then "draw the trail map".
- 2026-12-21: Agents are `{ x, y, heading }` objects for now, for readability. Planned, not done: switch to a `Float32Array` laid out `[x, y, heading, …]` before the GPU port, since the GPU only takes flat buffers.
- 2026-12-21: Planned, not done: a seeded random generator (e.g. mulberry32) so runs with different food points can be compared fairly.
- 2026-12-21: Agents wrap around the edges while learning the model on a blank canvas; real edges (city outline, rivers) replace this when the map comes in.
- 2026-12-21: The trail map is one `Float32Array`, one number per pixel, stored row by row (`y * width + x`), the same layout images and GPU buffers use.
- 2026-12-21: Draw the trail, not the agents (replaces "clear once, then update and draw every agent"). Each frame: all agents move and deposit 1, the trail decays, then the whole trail is written to the screen with `ImageData`.
- 2026-12-21: Decay is ×0.95 per frame and display brightness is ×200. Both are starting values to play with; brightness only affects the picture, not the simulation.
- 2026-12-23: Sensing: three readings, 9 pixels out, at 0 and ±45°; turn 45° toward the strongest, keep going if ahead is strongest or tied. Starting values to play with.
- 2026-12-23: Simpler than Jones on one point: when both sides beat ahead, his agents turn randomly; ours turn to the stronger side.
- 2026-12-23: The network never settles for good. In a separate one-minute test of the same rules (one run), it kept merging into fewer, larger loops. So any comparison between runs needs the same number of frames.
- 2026-12-23: Record a short video in `captures/` whenever the picture visibly changes, named `YYYY-MM-DD-what-it-shows.mov`. Keep files to a few MB, since git keeps every version. If a clip is sped up, say by how much wherever it is shown.
- 2026-12-23: Diffusion: each cell moves `diffuseAmount` (0.2 for now) of the way toward its 3×3 average, using a second array (`nextTrail`). Jones uses the full average, which is an amount of 1.
- 2026-12-23: More diffusion seems to thin the network faster. In separate one-minute tests (one run per setting), 0.05 still had a few large loops at the end; 0.2 and above had only a few strands. Pick by eye for now.
- 2026-12-24: Food adds 5 to a 5×5 block of trail every frame. This holds lines that bump into it but doesn't attract agents from farther than their feelers reach (9 pixels).
- 2026-12-24: Food also has a scent map, `strength × e^(−distance / range)`, added to the trail when agents sense. Strength 1 and range 40 for now; worked out once at the start.
- 2026-12-24: Scent does not make the agents link two foods reliably. At the current settings, separate one-minute tests ended with the foods linked in 1 of 5 runs (2 of 5 with no scent), too few runs to say scent helps or hurts. At strength 5, with walls instead of wrapping, also 1 of 5, and in the one run looked at closely only a blob on each food was left.
- 2026-12-24: The agent model has nothing that rewards connecting foods, which is a reason to build Tero's flow model later.
- 2026-12-25: Closer food links better, up to a point. Two foods still linked after 3,600 steps (wrapping edges, scratch test): 6 of 28 runs at 140 pixels apart, 21 of 28 at 60, 21 of 28 at 30. Where the drop happens between 60 and 140 is untested.
- 2026-12-25: Three foods (60-pixel triangle) don't stay connected. In scratch tests no run joined all three after 10,800 steps: 20 of 21 kept one link with wrapping, 13 of 14 with walls.
- 2026-12-25: Walls replace wrapping: a blocked agent stays put and turns to a random heading; feelers read -1 off the canvas. `diffuse()` still wraps, so a little trail leaks across edges; fix when the map goes in.
- 2026-12-25: Compare runs at fixed times: 3,600 steps (20 seconds at `stepsPerFrame` 3, still changing) and 10,800 steps (60 seconds, mostly settled).
- 2026-12-25: One run is never "the" network. Idea for the map and prints: run it many times and draw the links that keep coming back darker.
- 2026-12-26: Walls are now the edge of the land, not the canvas: `land` holds 1 or 0 per pixel. Agents start and stay on land, feelers read -1 off it, and `diffuse()` keeps the trail at 0 there (this fixes the 2026-12-25 leak).
- 2026-12-26: The city is about a quarter of the canvas, so 2,000 agents are packed closer than before and the lines are thicker. Runs on the map can't be compared directly with the blank-canvas runs.
- 2026-12-26: Food is drawn as pink squares, since a trail with no food looks the same as one with food.
- 2026-12-26: Open: should scent cross water? `scent` uses straight-line distance, so agents may smell food across a river they can't cross. West Philly's line runs along the river, which fits, but hasn't been tested.

### MAP

- 2026-12-20: Two kinds of map, compared later. Free space (Tero's Tokyo approach): only land, water and food; the network is designed from scratch. Street graph: Tero's model starts with every street as a tube and prunes; too dense for the physical dish, natural in code.
- 2026-12-20: Rivers are barriers, bridges are the only crossings (narrow land strips at real bridge locations). The Schuylkill matters most (West Philly / University City vs Center City); the Delaware is mostly the city's edge. Which bridges count (car, pedestrian, rail-trail) is still open.
- 2026-12-20: One-way streets don't fit Physarum (its tubes shuttle both ways); leave direction out.
- 2026-12-20: Map the Indego service area, not the whole city: at dish size the whole city is about 1:125,000 and clusters would crowd.
- 2026-12-20: Food points (still open) set the question: trip volume = riding as it is; population or jobs = people whether or not they ride; equity weighting (car-free households, SEPTA-cut neighborhoods) = people with the fewest options. Same simulation, different food, compare networks.
- 2026-12-26: The project isn't tied to Indego. Food is still open; parks and green spaces, SEPTA stations and personal places joined the list. The map works the same for any list of longitudes and latitudes.
- 2026-12-26: On screen, start with the whole city; the Indego-area crop (2026-12-20) was for the dish. Cropping later means changing the four bounds.
- 2026-12-26: Projection: longitude × cos(middle latitude), one scale for both directions, latitude flipped because canvas y points down. One pixel is about 107 meters on the 400×300 canvas.
- 2026-12-26: Outline and river shapes are City of Philadelphia public data (`services.arcgis.com/fLeGjb7u4uXqeF9q`): `City_Limits` (layer 0) and `Hydrographic_Features_Poly` (layer 1, `creek_name` Schuylkill River or Delaware River, `muni` Philadelphia city). Credit the city on the page.
- 2026-12-26: Rivers get a 1-pixel stroke on top of their fill. The Schuylkill is barely wider than a pixel, and without the stroke there were diagonal gaps to slip through. In a separate check, the stroke split the land into two pieces, east and west. Rivers are drawn slightly wide as a result.
- 2026-12-26: Put it online once it has the map, a title and label saying it's a model, and a layout that works on a phone. WebGPU can come after.

### ORGANISM

- 2026-12-20: Order dormant sclerotia, not active plasmodium: they survive winter shipping and wait until needed.
- 2026-12-20: Plain agar (1–2%), rolled oats, dark, room temperature. Physarum avoids light and salt, so either can mark barriers (Tero used light for coastline and mountains). Test whether dim red light disturbs it before relying on it for photos.
- 2026-12-20: Shape the agar with a silicone mold rather than cutting: the master is a copy of the agar piece (land raised, rivers as gaps); platinum-cure, food-safe silicone; the mold can be the growing dish. Avoid resin (SLA) masters (they can stop platinum silicone curing); PLA softens near 60 °C, so prefer PETG or let the agar cool. No release agent. Clean with alcohol between runs. Simplify narrow rivers at dish scale.
- 2026-12-20: Before the map: two oats, then a triangle, to learn how it behaves.
- 2026-12-20: Printing the master: a family member's 3D printer, or a NextFab membership. Not decided.

### VALUE AND LIMITS

- 2026-12-20: No Philadelphia version found (closest: NJIT's slime-mold-inspired on-demand buses with Monroe County, PA). A slime mold network is a provocation, not a plan: it doesn't know streets, hills, cost or politics. Real value: measurable comparison (total length, travel efficiency, fault tolerance) against bike lanes and SEPTA; gaps where it builds a strong link the city lacks; explaining efficiency vs resilience to the public.
- 2026-12-23: The dish does not prove the simulation right, or the other way around. The agents stand in for the organism's moving material, and Tero's flow model is closer to how its tubes work. Compare where the two networks agree and differ, over several runs of each.
