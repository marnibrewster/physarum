import cityLimits from './city-limits.json';
import rivers from './rivers.json';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<canvas id="myCanvas" width="400" height="300"></canvas>`;

const canvas = document.getElementById('myCanvas') as HTMLCanvasElement | null;

if (!canvas) {
  throw new Error('Could not find canvas');
}

const ctx = canvas.getContext('2d');

if (!ctx) {
  throw new Error('Could not initialize 2D context');
}

// Clear the canvas before we redraw all of the dots at their new locations:
const width = canvas.width;
const height = canvas.height;
const outline = cityLimits.features[0].geometry.coordinates[0];

let minLon = Infinity;
let maxLon = -Infinity;
let minLat = Infinity;
let maxLat = -Infinity;

for (const [lon, lat] of outline) {
  minLon = Math.min(minLon, lon);
  maxLon = Math.max(maxLon, lon);
  minLat = Math.min(minLat, lat);
  maxLat = Math.max(maxLat, lat);
}

const padding = 10;
const middleLat = (minLat + maxLat) / 2;
const lonShrink = Math.cos(middleLat * Math.PI / 180); // cos wants radians

const cityWidth = (maxLon - minLon) * lonShrink;
const cityHeight = maxLat - minLat;

// pixel per degree: whichever direction is the tighter fit
const scale = Math.min((width - padding * 2) / cityWidth, (height - padding * 2) / cityHeight);

const offsetX = (width - cityWidth * scale) / 2;
const offsetY = (height - cityHeight * scale) / 2;

function project(lon: number, lat: number) {
  return {
    x: offsetX + (lon - minLon) * lonShrink * scale,
    y: offsetY + (maxLat - lat) * scale
  }
}

const cityPath = new Path2D();
for (const [lon, lat] of outline) {
  const { x, y } = project(lon, lat);
  cityPath.lineTo(x, y);
}
cityPath.closePath();

const riverPath = new Path2D();
for (const feature of rivers.features) {
  for (const ring of feature.geometry.coordinates) {
    ring.forEach(([lon, lat], i) => {
      const { x, y } = project(lon, lat);
      if (i === 0) {
        riverPath.moveTo(x, y); // lift the pen between shapes
      } else {
        riverPath.lineTo(x, y);
      }
    });
    riverPath.closePath();
  }
}

ctx.fill(riverPath);
ctx.stroke(riverPath);
const riverPixels = ctx.getImageData(0, 0, width, height).data;

const land = new Uint32Array(width * height);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const isRiver = riverPixels[i * 4 + 3] > 127; // alpha: was anything drawn here? 
    if (ctx.isPointInPath(cityPath, x + 0.5, y + 0.5) && !isRiver) {
      land[i] = 1;
    }
  }
}

function isLand(x: number, y: number) {
  if (x < 0 || x >= width || y < 0 || y >= height) {
    return false;
  } 
  return land[Math.floor(y) * width + Math.floor(x)] === 1;
}

ctx.strokeStyle = '#10b981';
ctx.fillStyle = '#1e40af';

type Agent = { x: number; y: number; heading: number; }
const agents: Agent[] = [];

const trail = new Float32Array(width * height);
const nextTrail = new Float32Array(width * height);
const diffuseAmount = 0.2;
const foodAmount = 5;
const foodRadius = 2;
const foods = [
  { x: 170, y: 165 },
  { x: 230, y: 165 },
  { x: 200, y: 113 }
];
const scentStrength = 1;
const scentRange = 40;
const scent = new Float32Array(width * height);

for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    for (const food of foods) {
      const distance = Math.hypot(x - food.x, y - food.y);
      scent[y * width + x] += scentStrength * Math.exp(-distance / scentRange);
    }
  }
}

const image = ctx.createImageData(width, height);

while (agents.length < 2000) {
  const x = Math.random() * width;
  const y = Math.random() * height;
  if (isLand(x, y)) {
    agents.push({ x, y, heading: Math.random() * 2 * Math.PI });
  }
}

const sensorDistance = 9;
const sensorAngle = Math.PI / 4; // 45 degrees
const turnAngle = Math.PI / 4; // 45 degrees

function diffuse() {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let dy = -1; dy<= 1; dy++) {
        for (let dx = -1; dx<= 1; dx++) {
          const nx = (x + dx + width) % width;
          const ny = (y + dy + height) % height;
          sum += trail[ny * width + nx];
        }
      }
      const i = y * width + x;
      if (land[i] === 0) {
        nextTrail[i] = 0;
        continue;
      }
      nextTrail[i] = trail[i] * (1 - diffuseAmount) + (sum / 9) * diffuseAmount;
    }
  }
  trail.set(nextTrail);
}

function sense(a: Agent, offset: number) {
  const angle = a.heading + offset;
  const x = Math.floor(a.x + Math.cos(angle) * sensorDistance);
  const y = Math.floor(a.y + Math.sin(angle) * sensorDistance);
  if (x < 0 || x >= width || y < 0 || y >= height) {
    return -1;
  }
  if (!isLand(x, y)) {
    return -1;
  }
  const index = y * width + x;
  return trail[index] + scent[index];
}

function feed() {
  for (const food of foods) {
    for (let dy = -foodRadius; dy <= foodRadius; dy++) {
      for (let dx = -foodRadius; dx <= foodRadius; dx++) {
        trail[(food.y + dy) * width + (food.x + dx)] += foodAmount;
      }
    }
  }
}

function step() {
  if (!ctx || !canvas) {
    return;
  }
  
  const speed = 1;

  for (const a of agents) {
    const left = sense(a, -sensorAngle);
    const ahead = sense(a, 0);
    const right = sense(a, sensorAngle);

    if (ahead >= left && ahead >= right) {
      // strongest is ahead, keep going
    } else if (left > right){
      a.heading -= turnAngle;
    } else {
      a.heading += turnAngle;
    }

    const nextX = a.x + Math.cos(a.heading) * speed;
    const nextY = a.y + Math.sin(a.heading) * speed;

    if (nextX < 0 || nextX >= width || nextY < 0 || nextY >= height) {
      a.heading = Math.random() * 2 * Math.PI;
    } else if (!isLand(nextX, nextY)) {
      a.heading = Math.random() * 2 * Math.PI;
    } else {
      a.x = nextX;
      a.y = nextY;
    }
    
    const index = Math.floor(a.y) * width + Math.floor(a.x);
    trail[index] += 1;
  }

  feed();
  diffuse();

  for (let i = 0; i < trail.length; i++) {
    trail[i] *= 0.95;
    const brightness = trail[i] * 200;
    image.data[i * 4] = brightness; // red
    image.data[i * 4 + 1] = brightness; // green
    image.data[i * 4 + 2] = brightness; // blue
    image.data[i * 4 + 3] = 255; // alpha: fully opaque
  }
  ctx.putImageData(image, 0, 0);
}

const stepsPerFrame = 3;

function loop() {
  for (let i = 0; i < stepsPerFrame; i++) {
    step();
  }
  if (ctx) {
    ctx.fillStyle = '#1e40af';
    ctx.fill(riverPath);
    ctx.stroke(cityPath);
  
    ctx.fillStyle = 'hotpink';
    for (const food of foods) {
      ctx.fillRect(food.x - foodRadius, food.y - foodRadius, 5, 5);
    }
  }
  ctx?.stroke?.(cityPath);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);