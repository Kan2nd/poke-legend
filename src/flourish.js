// Little body movements laid over the sprites' own animations: they breathe while waiting,
// bounce as they walk, flinch when hit, hop to an order, cheer a victory and fall when beaten.
// A pose is { up, back, wide, tall }: lift, push away from the blow, and squash and stretch.

const arch = (k) => Math.sin(Math.max(0, Math.min(1, k)) * Math.PI);

const MOVES = {
  // "Got it!": a small hop when given an order
  hop: { time: 0.26, pose: (k) => ({ up: arch(k) * 0.28, wide: 1 - arch(k) * 0.06, tall: 1 + arch(k) * 0.08 }) },
  // the squash on coming down
  land: { time: 0.2, pose: (k) => ({ wide: 1 + arch(k) * 0.2, tall: 1 - arch(k) * 0.2 }) },
  // knocked back a little and squashed by a blow
  hit: { time: 0.24, pose: (k) => ({ back: arch(k * 1.4) * 0.22, wide: 1 + arch(k * 1.4) * 0.14, tall: 1 - arch(k * 1.4) * 0.12 }) },
  // two jumps for joy
  cheer: { time: 0.84, pose: (k) => { const s = Math.abs(Math.sin(k * Math.PI * 2)); return { up: s * 0.55, wide: 1.1 - s * 0.16, tall: 0.9 + s * 0.18 }; } },
  // tossed up, then flat on the ground
  fall: {
    time: 0.55,
    pose: (k) => (k < 0.55
      ? { up: arch(k / 0.55) * 0.45, back: (k / 0.55) * 0.3, wide: 1 - arch(k / 0.55) * 0.1, tall: 1 + arch(k / 0.55) * 0.1 }
      : { back: 0.3 * (1 - (k - 0.55) / 0.45), wide: 1 + arch((k - 0.55) / 0.45) * 0.3, tall: 1 - arch((k - 0.55) / 0.45) * 0.3 }),
  },
};

// Starts a movement. wait: seconds before it begins, so a team does not move as one.
// away: [x, z] the direction a blow came towards, for the flinch.
export function react(u, name, { wait = 0, away = null } = {}) {
  u.react = { name, t: -wait, away };
}

// This frame's pose for a Pokemon. clock: the battle's time.
export function flourish(u, dt, clock) {
  const pose = { x: 0, z: 0, up: 0, wide: 1, tall: 1 };
  const asleep = Boolean(u.status?.sleep || u.status?.freeze);
  if (!u.dead && !u.motion && !asleep) {
    if (u.moving) {
      // a bounce to each step (fliers have their own bobbing)
      if (!u.lift) pose.up = Math.abs(Math.sin(clock * 10 + u.bob)) * 0.07;
    } else {
      const breath = Math.sin(clock * 2.8 + u.bob);
      pose.tall = 1 + breath * 0.025;
      pose.wide = 1 - breath * 0.012;
    }
  }
  const now = u.react;
  if (!now) return pose;
  now.t += dt;
  if (now.t < 0) return pose;
  const move = MOVES[now.name];
  const k = Math.min(1, now.t / move.time);
  const { up = 0, back = 0, wide = 1, tall = 1 } = move.pose(k);
  pose.up += up;
  pose.wide *= wide;
  pose.tall *= tall;
  if (back && now.away) {
    pose.x = now.away[0] * back;
    pose.z = now.away[1] * back;
  }
  if (k >= 1) u.react = null;
  return pose;
}
