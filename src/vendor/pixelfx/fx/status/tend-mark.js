import { fit, clamp, rand, wrap, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Tend mark",
  desc: "A mark on the friend a healer is looking after: a green ring turns on the floor round its feet, bright arcs chasing, and small crosses drift up beside it.",
  tags: ["heal", "marker", "aura", "target", "loop"],
  size: [56, 60],
  origin: [28, 48],
  duration: 1.6,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#0d3a24", "#17703c", "#2fae52", "#6fe06a", "#c4ffa8", "#f4ffe8"],
    radius: 17,
    seed: 6,
  },
};

// the ring in perspective, one half at a time: far (behind the character) or near
function ring(p, t, o, near) {
  const C = fit(o.palette, 6), ph = t / meta.duration, rx = o.radius, ry = rx * 0.36;
  const steps = Math.ceil(rx * 7);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * TAU, s = Math.sin(a);
    if (s >= 0 !== near) continue;
    const x = Math.cos(a) * rx, y = s * ry;
    // three bright arcs chase round it
    const chase = wrap((a / TAU) * 3 - ph * 3, 1);
    const c = chase > 0.82 ? C[5] : chase > 0.6 ? C[4] : chase > 0.3 ? C[3] : C[2];
    p.px(x, y, c);
    p.px(x, y + 1, C[1]);
    if (chase > 0.6) p.light(x, y, C[3], 0.7);
  }
  p.glow(0, near ? ry : -ry, rx, C[2], 0.18);
}

export function drawBack(p, t, o) {
  ring(p, t, o, false);
}

export function draw(p, t, o) {
  ring(p, t, o, true);
  const C = fit(o.palette, 6), ph = t / meta.duration;
  for (let i = 0; i < 3; i++) {
    const age = wrap(ph + i / 3, 1), side = i === 1 ? -1 : 1;
    const x = side * (o.radius - 4 + rand(o.seed, i) * 4) + Math.sin((age + i) * TAU) * 1.5, y = -3 - age * 30;
    const fade = clamp(Math.min(age * 6, (1 - age) * 3));
    const arm = age < 0.6 ? 2 : 1;
    for (let d = -arm - 1; d <= arm + 1; d++) {
      p.dot(x + d, y - 1, C[0], fade * (Math.abs(d) <= 1 ? 1 : 0));
      p.dot(x + d, y + 1, C[0], fade * (Math.abs(d) <= 1 ? 1 : 0));
    }
    for (let d = -arm; d <= arm; d++) {
      p.dot(x + d, y, d === 0 ? WHITE : C[4], fade);
      p.dot(x, y + d, d === 0 ? WHITE : C[4], fade);
    }
    p.glow(x, y, 6, C[3], 0.35 * fade);
  }
}
