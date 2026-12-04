// The slow moment, as in Legend of Roland. While you pick a target for a skill, time crawls and
// the field dims. When one of your skills goes off, the field goes dark, speed lines rush in and
// everything but the two Pokemon involved fades, then the light and the pace come back.
const HOLD = 0.55; // seconds of the dark moment
const EASE = 0.45; // and of coming back
const REST = 1.1; // no second moment this soon after one
const CHOOSING = { pace: 0.3, dark: 0.4 };
const FIRING = { pace: 0.16, dark: 1 };

const mix = (a, b, k) => a + (b - a) * k;

export function createFocus({ canvas, dim, toScreen, chest }) {
  const ctx = canvas.getContext('2d');
  let left = 0; // seconds left of a firing moment
  let since = REST;
  let units = [];
  let dark = 0;
  let pace = 1;

  function fire(user, target) {
    if (since < REST) return false;
    left = HOLD + EASE;
    since = 0;
    units = [user, target].filter(Boolean);
    return true;
  }

  function lines(unit, strength) {
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    if (strength <= 0 || !unit) return;
    const centre = toScreen(chest(unit));
    const reach = Math.hypot(w, h);
    ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const angle = Math.random() * Math.PI * 2;
      const from = reach * (0.22 + Math.random() * 0.2);
      const to = from + reach * (0.15 + Math.random() * 0.4);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.08 + Math.random() * 0.3) * strength})`;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.moveTo(centre.x + Math.cos(angle) * from, centre.y + Math.sin(angle) * from);
      ctx.lineTo(centre.x + Math.cos(angle) * to, centre.y + Math.sin(angle) * to);
      ctx.stroke();
    }
  }

  // dt is real time. choosing: a skill is waiting for its target. Returns the game's pace.
  function update(dt, choosing) {
    since += dt;
    if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    const rest = choosing ? CHOOSING : { pace: 1, dark: 0 };
    if (left > 0) {
      left = Math.max(0, left - dt);
      const k = Math.min(1, left / EASE); // 1 while held, falling to 0 on the way back
      pace = mix(rest.pace, FIRING.pace, k);
      dark = mix(rest.dark, FIRING.dark, k);
      lines(units[0], k);
      if (!left) units = [];
    } else {
      const step = Math.min(1, dt * 10);
      pace = mix(pace, rest.pace, step);
      dark = mix(dark, rest.dark, step);
      if (dark < 0.01) dark = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    dim(dark);
    return pace;
  }

  function reset() {
    left = 0;
    since = REST;
    units = [];
    dark = 0;
    pace = 1;
    dim(0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  return {
    fire,
    update,
    reset,
    // who stays bright, and how far the others are shaded (0 to 1)
    get spotlight() { return units; },
    get shade() { return units.length ? dark : 0; },
  };
}
