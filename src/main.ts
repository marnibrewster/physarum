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

ctx.fillStyle = '#0b0f0e';
ctx.fillRect(0, 0, width, height);

ctx.fillStyle = '#10b981';
ctx.fillRect(width / 2, height / 2, 1, 1);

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

for (let i = 0; i < 2000; i++) {
  // floor these for cripsness so that they're not drawn on half pixels
  agents.push({ x:  Math.random() * width, y:  Math.random() * height, heading: Math.random() * 2 * Math.PI } );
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
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);