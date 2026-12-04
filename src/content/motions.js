// How a Pokemon's body moves while it uses a move. A move picks one with `motion`.
//
//   time    seconds the motion takes
//   hit     when the move lands, as a share of that time
//   reach   true when "forward" means all the way onto the target (contact moves);
//           otherwise it is measured in single world units
//   pose(k) where the body is at share k: { forward, up, side, wide, tall, spin, hide, dirt }
//           hide: underground (not drawn and cannot be hit); dirt: kicks up earth where it is

const clamp = (v) => Math.max(0, Math.min(1, v));
const part = (k, from, to) => clamp((k - from) / (to - from));
const arch = (k) => Math.sin(clamp(k) * Math.PI);
const out = (k) => 1 - (1 - k) ** 3;

export const MOTIONS = {
  // a quick step in and back
  lunge: { time: 0.45, hit: 0.45, reach: true, pose: (k) => ({ forward: k < 0.45 ? 0.75 * out(k / 0.45) : 0.75 * (1 - part(k, 0.45, 1)) }) },
  // wind up, then run into the target
  charge: {
    time: 0.65, hit: 0.55, reach: true,
    pose: (k) => ({
      forward: k < 0.28 ? -0.2 * (k / 0.28) : k < 0.55 ? -0.2 + 1.2 * part(k, 0.28, 0.55) ** 2 : 1 - part(k, 0.62, 1),
      tall: k < 0.28 ? 1 - 0.15 * (k / 0.28) : 1,
      wide: k < 0.28 ? 1 + 0.12 * (k / 0.28) : 1,
    }),
  },
  // hop onto the target
  jump: {
    time: 0.7, hit: 0.55, reach: true,
    pose: (k) => ({ forward: k < 0.55 ? k / 0.55 : 1 - part(k, 0.65, 1), up: k < 0.55 ? 2 * arch(k / 0.55) : 0.7 * arch(part(k, 0.65, 1)) }),
  },
  // leap high, hang, then crash down flat on the target
  slam: {
    time: 1.15, hit: 0.62, reach: true,
    pose: (k) => {
      if (k < 0.42) return { forward: part(k, 0, 0.42), up: 4.5 * out(k / 0.42), tall: 1.12, wide: 0.92 };
      if (k < 0.52) return { forward: 1, up: 4.5, spin: 0 };
      if (k < 0.62) return { forward: 1, up: 4.5 * (1 - part(k, 0.52, 0.62) ** 2), tall: 1.2, wide: 0.85 };
      if (k < 0.76) return { forward: 1, tall: 0.55, wide: 1.45 };
      return { forward: 1 - part(k, 0.76, 1), up: 1.1 * arch(part(k, 0.76, 1)) };
    },
  },
  // Dig: sink into the ground, tunnel to the target unseen, burst up under it
  burrow: {
    time: 1.7, hit: 0.7, reach: true,
    pose: (k) => {
      if (k < 0.2) return { tall: 1 - (k / 0.2) * 0.85, wide: 1 + (k / 0.2) * 0.2, dirt: true };
      if (k < 0.66) return { forward: part(k, 0.2, 0.66), hide: true, dirt: true };
      if (k < 0.84) return { forward: 1, up: 2.4 * arch(part(k, 0.66, 0.92)), tall: 1.2, wide: 0.9, dirt: k < 0.72 };
      return { forward: 1 - part(k, 0.84, 1), up: 1.2 * arch(part(k, 0.66, 1)) };
    },
  },
  // draw the arm back, then drive it straight in
  punch: {
    time: 0.85, hit: 0.6, reach: true,
    pose: (k) => {
      if (k < 0.42) return { forward: -0.3 * (k / 0.42), wide: 1 + 0.15 * (k / 0.42), tall: 1 - 0.08 * (k / 0.42) };
      if (k < 0.6) return { forward: -0.3 + 1.3 * part(k, 0.42, 0.6) ** 3, wide: 0.92, tall: 1.08 };
      return { forward: 1 - part(k, 0.72, 1) };
    },
  },
  // hop up and bring a blow straight down
  chop: {
    time: 0.8, hit: 0.62, reach: true,
    pose: (k) => {
      if (k < 0.5) return { forward: 0.85 * part(k, 0, 0.5), up: 1.5 * out(k / 0.5), tall: 1.15, wide: 0.9 };
      if (k < 0.62) return { forward: 0.85 + 0.15 * part(k, 0.5, 0.62), up: 1.5 * (1 - part(k, 0.5, 0.62) ** 2), tall: 0.8, wide: 1.2 };
      return { forward: 1 - part(k, 0.7, 1) };
    },
  },
  // spring at the target and snap the jaws twice
  chomp: {
    time: 0.8, hit: 0.45, reach: true,
    pose: (k) => {
      if (k < 0.35) return { forward: part(k, 0, 0.35), up: 0.8 * arch(k / 0.35), tall: 1.15 };
      if (k < 0.75) { const snap = Math.abs(Math.sin(part(k, 0.35, 0.75) * Math.PI * 2)); return { forward: 1, tall: 1 - 0.35 * snap, wide: 1 + 0.25 * snap }; }
      return { forward: 1 - part(k, 0.75, 1) };
    },
  },
  // step in and rake across
  swipe: {
    time: 0.65, hit: 0.5, reach: true,
    pose: (k) => ({ forward: k < 0.4 ? 0.9 * out(k / 0.4) : 0.9 * (1 - part(k, 0.65, 1)), side: k < 0.35 ? -0.7 * (k / 0.35) : k < 0.65 ? -0.7 + 1.4 * part(k, 0.35, 0.65) : 0.7 * (1 - part(k, 0.65, 1)) }),
  },
  // tuck into a ball and roll over the target
  roll: { time: 1, hit: 0.55, reach: true, pose: (k) => ({ forward: k < 0.55 ? part(k, 0, 0.55) ** 1.6 : 1 - part(k, 0.65, 1), spin: Math.floor(k * 26), tall: 0.85, wide: 1.1, up: 0.15 * Math.abs(Math.sin(k * Math.PI * 10)) }) },
  // three quick jabs of the beak
  peck: { time: 0.8, hit: 0.35, reach: true, pose: (k) => ({ forward: k < 0.2 ? 0.7 * (k / 0.2) : k < 0.8 ? 0.65 + 0.35 * Math.abs(Math.sin(part(k, 0.2, 0.8) * Math.PI * 3)) : 0.65 * (1 - part(k, 0.8, 1)) }) },
  // lean back and lash out from where it stands
  lash: { time: 0.7, hit: 0.5, reach: false, pose: (k) => ({ forward: k < 0.35 ? -0.3 * (k / 0.35) : -0.3 * (1 - part(k, 0.35, 1)) + 0.9 * arch(part(k, 0.35, 1)), tall: k < 0.35 ? 1.12 : 1 }) },
  // ride up on a wave and sweep round
  wave: { time: 1.1, hit: 0.5, reach: false, pose: (k) => ({ up: 1.4 * arch(k), side: 0.9 * Math.sin(k * Math.PI * 2), forward: 0.5 * arch(k) }) },
  // jump on the spot and shake the ground
  stomp: {
    time: 0.9, hit: 0.55, reach: false,
    pose: (k) => (k < 0.55
      ? { up: 2.4 * arch(k / 0.55), tall: 1.08 }
      : { tall: k < 0.72 ? 0.65 : 1, wide: k < 0.72 ? 1.3 : 1 }),
  },
  // rise, then swoop down through the target
  dive: {
    time: 0.8, hit: 0.58, reach: true,
    pose: (k) => {
      if (k < 0.34) return { forward: -0.15 * (k / 0.34), up: 2.4 * out(k / 0.34) };
      if (k < 0.58) return { forward: -0.15 + 1.15 * part(k, 0.34, 0.58) ** 2, up: 2.4 * (1 - part(k, 0.34, 0.58)) + 0.2 };
      return { forward: 1 - part(k, 0.62, 1), up: 1.4 * arch(part(k, 0.6, 1)) };
    },
  },
  // a rain of quick blows
  flurry: {
    time: 0.9, hit: 0.25, reach: true,
    pose: (k) => ({ forward: k < 0.2 ? k / 0.2 * 0.7 : k < 0.8 ? 0.7 + 0.25 * Math.sin(k * 60) : 0.7 * (1 - part(k, 0.8, 1)), side: k > 0.2 && k < 0.8 ? 0.15 * Math.sin(k * 41) : 0 }),
  },
  // spin on the spot
  spin: { time: 0.65, hit: 0.5, reach: false, pose: (k) => ({ spin: Math.floor(k * 16), up: 0.7 * arch(k) }) },
  // spin, then swing into the target
  tail: {
    time: 0.8, hit: 0.62, reach: true,
    pose: (k) => ({ spin: k < 0.62 ? Math.floor(k * 14) : 0, forward: k < 0.62 ? part(k, 0.3, 0.62) : 1 - part(k, 0.68, 1), up: 0.8 * arch(part(k, 0.2, 0.62)) }),
  },
  // kick back as something is fired
  recoil: { time: 0.5, hit: 0.35, reach: false, pose: (k) => ({ forward: k < 0.35 ? 0.2 * (k / 0.35) : -0.35 * arch(part(k, 0.35, 1)), wide: k > 0.35 && k < 0.5 ? 1.1 : 1 }) },
  // dig in and tremble while a beam pours out
  brace: { time: 0.9, hit: 0.3, reach: false, pose: (k) => ({ forward: -0.25 * arch(k), side: k > 0.2 && k < 0.85 ? 0.06 * Math.sin(k * 90) : 0, tall: 0.92 }) },
  // throw something in an arc
  toss: { time: 0.6, hit: 0.45, reach: false, pose: (k) => ({ forward: k < 0.45 ? -0.3 * arch(k / 0.45) : 0.35 * arch(part(k, 0.45, 1)), up: 0.6 * arch(k) }) },
  // two happy hops
  hop: { time: 0.6, hit: 0.5, reach: false, pose: (k) => ({ up: 0.7 * Math.abs(Math.sin(k * Math.PI * 2)) }) },
  // drift up while concentrating
  float: { time: 0.8, hit: 0.55, reach: false, pose: (k) => ({ up: 1.2 * arch(k) }) },
  // lift off and beat the wings
  flap: { time: 0.85, hit: 0.5, reach: false, pose: (k) => ({ up: 1.7 * arch(k) + 0.18 * Math.sin(k * 45), forward: -0.2 * arch(k) }) },
};
