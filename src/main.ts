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
  agents.push({ x:  Math.random() * canvas.width, y:  Math.random() * canvas.height, heading: Math.random() * 2 * Math.PI } );
}

function step() {
  if (!ctx || !canvas) {
    return;
  }
  
  const speed = 1;
    
  // Clear the canvas before we redraw all of the dots at their new locations:
  const width = canvas.width;
  const height = canvas.height;
  ctx.fillStyle = '#0b0f0e';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = 'hotpink';
  

  for (const a of agents) {  
    a.x = a.x + Math.cos(a.heading) * speed;
    a.y = a.y + Math.sin(a.heading) * speed;
    if (a.x < 0) {
      a.x = a.x + width;
    }
    if (a.x >= width) {
      a.x = a.x - width;
    }
    if (a.y < 0) {
      a.y = a.y + height;
    }
    if (a.y >= height) {
      a.y = a.y - height;
    }
    ctx.fillRect(Math.floor(a.x), Math.floor(a.y), 1, 1);
  }
  
    requestAnimationFrame(step);
}

requestAnimationFrame(step);