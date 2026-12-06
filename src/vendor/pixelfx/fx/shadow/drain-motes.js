import { fit, clamp, smooth, bump, rand, sparkle, TAU, WHITE } from "../../core/index.js";

export const meta = {
  name: "Drain motes",
  desc: "A wet burst where the blow lands, then red motes are pulled back along arcs into the attacker, who takes them in with a small flash.",
  tags: ["drain", "lifesteal", "blood", "absorb", "one-shot"],
  size: [136, 96],
  origin: [30, 64],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#3a0612", "#7a0c22", "#c01e34", "#f2474c", "#ff9a86", "#ffe3d6"],
    length: 52, // how far the struck target is, to the right
    rise: 0, // and how much lower on screen (negative: higher)
    over: 0, // above 0: every mote arcs overhead, about this high, for a drinker close to what it drains
    seed: 4,
  },
};

const MOTES = 9, FLY = 0.38, HOME = [0, -18];

export function draw(p, t, o) {
  const C = fit(o.palette, 6), L = o.length, from = [L, -18 + o.rise];
  // the burst where it was struck
  if (t < 0.16) {
    const k = t / 0.16;
    p.ring(from[0], from[1], 3 + k * 9, 1.5, C[3], 1 - k);
    p.glow(from[0], from[1], 14, C[2], 0.6 * (1 - k));
  }
  for (let i = 0; i < MOTES; i++) {
    const start = i * 0.028 + rand(o.seed, i) * 0.04, age = (t - start) / FLY;
    if (age <= 0 || age >= 1.12) continue;
    const bend = o.over > 0 ? -o.over * (0.6 + rand(o.seed, i, 1) * 0.9) : (i % 2 ? 1 : -1) * (6 + rand(o.seed, i, 1) * 15), jx = (rand(o.seed, i, 2) - 0.5) * 8, jy = (rand(o.seed, i, 3) - 0.5) * 14;
    // out of the wound first, then faster and faster home
    const at = (u) => {
      const k = clamp(u) ** 1.8, a = [from[0] + jx, from[1] + jy], m = [L * 0.55, HOME[1] + o.rise * 0.5 + bend - 4];
      return [0, 1].map((d) => (1 - k) ** 2 * a[d] + 2 * (1 - k) * k * m[d] + k ** 2 * HOME[d]);
    };
    for (let s = 6; s >= 1; s--) {
      const [x, y] = at(age - s * 0.04);
      if (age - s * 0.04 > 0 && age - s * 0.04 < 1) p.rect(Math.floor(x), Math.floor(y), s > 3 ? 1 : 2, s > 3 ? 1 : 2, C[s > 4 ? 1 : s > 2 ? 2 : 3]);
    }
    if (age >= 1) continue;
    const [x, y] = at(age);
    // a bead with a dark rim, so it reads on a bright field too
    const X = Math.floor(x), Y = Math.floor(y);
    p.rect(X - 2, Y - 1, 5, 3, C[0]);
    p.rect(X - 1, Y - 2, 3, 5, C[0]);
    p.rect(X - 1, Y - 1, 3, 3, C[3]);
    p.px(X, Y - 1, C[4]);
    p.px(X - 1, Y, C[4]);
    p.px(X, Y, C[5]);
    p.glow(x, y, 8, C[3], 0.5);
  }
  // taking it in
  const take = bump(t, 0.34, 0.8);
  if (take > 0.02) {
    p.glow(HOME[0], HOME[1], 16, C[3], 0.55 * take);
    sparkle(p, HOME[0], HOME[1], 5 * take, C[4], C[2], 0.4 * take);
    const k = smooth(0.4, 0.8, t);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.3, r = 5 + k * 12;
      p.dot(HOME[0] + Math.cos(a) * r, HOME[1] + Math.sin(a) * r * 1.2, i % 2 ? C[4] : WHITE, 1 - k);
    }
  }
}
