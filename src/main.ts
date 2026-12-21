document.querySelector<HTMLDivElement>('#app')!.innerHTML = `<canvas id="myCanvas" width="400" height="300"></canvas>`;

const canvas = document.getElementById('myCanvas') as HTMLCanvasElement | null;

if (!canvas) {
  throw new Error('Could not find canvas');
}

const ctx = canvas.getContext('2d');

if (!ctx) {
  throw new Error('Could not initialize 2D context');
}

ctx.fillStyle = '#0b0f0e';
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.fillStyle = '#10b981';
ctx.fillRect(canvas.width / 2, canvas.height / 2, 1, 1);

type Agent = { x: number; y: number; heading: number; }
const agents: Agent[] = [];

for (let i = 0; i < 2000; i++) {
  // floor these for cripsness so that they're not drawn on half pixels
  // ctx.fillRect(Math.floor(Math.random() * canvas.width), Math.floor(Math.random() * canvas.height), 1, 1);
  agents.push({ x:  Math.random() * canvas.width, y:  Math.random() * canvas.height, heading: Math.random() * 2 * Math.PI } );
}

let start: DOMHighResTimeStamp | undefined;

function step(timestamp: DOMHighResTimeStamp) {
  if (start === undefined) {
    start = timestamp;
  }

  if (!ctx || !canvas) {
    return;
  }
  
  
  const shift = 200;
  const speed = 1;
    
  // Clear the canvas before we redraw all of the dots at their new locations:
  ctx.fillStyle = '#0b0f0e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const a of agents) {
    ctx.fillStyle = 'hotpink';
    a.x = a.x + Math.cos(a.heading) * speed;
    a.y = a.y + Math.sin(a.heading) * speed;
    ctx.fillRect(Math.floor(a.x), Math.floor(a.y), 1, 1);
  }
  
  // if (shift < 200) {    
    requestAnimationFrame(step);
  // }
}

requestAnimationFrame(step);