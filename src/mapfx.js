// Life on the maps: the sea glints. The map picture is read once, a set of spots on open water is
// chosen from it, and a canvas over the picture draws a short white dash at each, blinking in held
// steps and drifting a pixel at a time. Everything moves in whole map pixels.
const STEP = 6; // held steps per second

// Where the water is: bluish pixels with another blue pixel in the cells around them.
function seaSpots(image) {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const water = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const i = (y * width + x) * 4;
    return data[i + 3] > 200 && data[i + 2] > 150 && data[i + 2] > data[i] + 50 && data[i + 2] > data[i + 1] + 10;
  };
  let seed = 17;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = [];
  for (let tries = 0; tries < 6000 && spots.length < 90; tries++) {
    const x = Math.floor(random() * (width - 6)) + 3;
    const y = Math.floor(random() * (height - 4)) + 2;
    if (![[0, 0], [-3, 0], [3, 0], [0, 2], [0, -2]].every(([dx, dy]) => water(x + dx, y + dy))) continue;
    if (spots.some((s) => Math.abs(s.x - x) < 9 && Math.abs(s.y - y) < 6)) continue;
    spots.push({ x, y, phase: random() * 8, length: 2 + Math.floor(random() * 3) });
  }
  return { spots, width, height };
}

export function animateSea(board) {
  const art = board?.querySelector('.map-art');
  if (!art || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const start = () => {
    const { spots, width, height } = seaSpots(art);
    const canvas = document.createElement('canvas');
    canvas.className = 'map-glints';
    canvas.width = width;
    canvas.height = height;
    canvas.setAttribute('aria-hidden', 'true');
    art.after(canvas);
    const ctx = canvas.getContext('2d');
    const began = performance.now();
    let shown = -1;
    const frame = (now) => {
      if (!canvas.isConnected) return;
      const step = Math.floor(((now - began) / 1000) * STEP);
      if (step !== shown) {
        shown = step;
        ctx.clearRect(0, 0, width, height);
        for (const s of spots) {
          const cycle = (step + Math.floor(s.phase * STEP)) % 24; // a glint lasts a few steps, then the spot rests
          if (cycle > 3) continue;
          const peak = cycle === 1 || cycle === 2;
          const wide = (peak ? s.length + 1 : s.length - 1) * 3; // the map picture is 16 px a square: glints are 2 px thick, 6 to 12 long
          ctx.fillStyle = peak ? '#ffffff' : '#cfe8ff';
          ctx.fillRect(s.x - (wide >> 1), s.y, wide, 2);
          if (peak) ctx.fillRect(s.x - 1, s.y - 3, 2, 8);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  if (art.complete && art.naturalWidth) start();
  else art.addEventListener('load', start, { once: true });
}
