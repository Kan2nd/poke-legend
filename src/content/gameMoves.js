// The rest of the moves the Pokemon of this game learn in the real games (see gameLearnsets.js).
// One line each:  attack(id, name, type, kind, power, motion, info, look, extra)
//                 trick(id, name, type, kind, motion, info, look, extra)   a move with no damage
// `power` is the power the move has in the games; it is turned into this game's numbers below.
// kind: hit shot line blast nova, or for tricks: shot (aimed at one foe), foes (every foe near
// the user), self, party (your whole side). What the extra fields do is in moveRules.js.

const b = (a, s = 1, more = {}) => ({ a, s, ...more });
const at = (...list) => ({ hit: list });
const shake = (...list) => ({ hit: list, shake: true });
const fly = (travel, ...list) => ({ travel: { n: 1, s: 1, speed: 11, ...travel }, hit: list });
const ring = (a, s, ...list) => ({ ring: [{ a, s, n: 10 }], hit: list });

const RANGE = { hit: 0.7, shot: 6, line: 5.5, blast: 6 };
const game = (power) => Math.round(18 + 0.45 * power);
const half = (n) => Math.round(n * 2) / 2;

export const GAME_MOVES = {};
function add(id, name, type, kind, motion, info, look, extra) {
  const first = look.hit?.[0]?.a ?? look.travel?.a ?? look.ring?.[0]?.a;
  GAME_MOVES[id] = {
    name, type, kind, motion, info, fx: look, icon: look.travel?.a ?? first, iconAt: 0.4,
    power: 0, range: RANGE[kind] ?? 0, cooldown: 9,
    ...(kind === 'nova' ? { radius: 3 } : kind === 'blast' ? { radius: 1.5 } : kind === 'foes' ? { radius: 4.5 } : kind === 'line' ? { width: 0.9 } : {}),
    ...extra,
  };
}

// A move that strikes several times does the damage of about three strikes in all.
function attack(id, name, type, kind, power, motion, info, look, extra = {}) {
  const several = extra.times ? 3 : 1;
  add(id, name, type, kind, motion, info, look, {
    power: power ? Math.round(game(power * several) / several) : 0,
    cooldown: half(2 + 0.07 * Math.min(150, (power || 60) * several)),
    ...extra,
  });
}
function trick(id, name, type, kind, motion, info, look, extra = {}) {
  add(id, name, type, kind, motion, info, look, extra);
}
const status = (id, seconds, chance = 1) => ({ id, seconds, chance });

// ---- contact attacks --------------------------------------------------------------------
attack('pound', 'Pound', 'normal', 'hit', 40, 'swipe', 'A slap', at(b('doubleHit', 0.9), b('puff', 0.6, { at: 0.1 })));
attack('drillPeck', 'Drill Peck', 'flying', 'hit', 80, 'peck', 'Spinning beak', at(b('pluck', 1.2), b('gyroBall', 0.6, { at: 0.08, tint: '#cfe0ff' })));
attack('hornAttack', 'Horn Attack', 'normal', 'hit', 65, 'charge', 'Jabs with a horn', at(b('megahorn', 0.8, { tint: '#f0e8d0' }), b('impact', 0.6, { at: 0.1 })));
attack('megahorn', 'Megahorn', 'bug', 'hit', 120, 'charge', 'A huge horn charge', shake(b('megahorn', 1.6), b('bigImpact', 0.8, { at: 0.15 })));
attack('megaPunch', 'Mega Punch', 'normal', 'hit', 80, 'punch', 'A heavy punch', shake(b('bulletPunch', 1.3), b('superImpact', 0.9, { at: 0.1 })));
attack('megaKick', 'Mega Kick', 'normal', 'hit', 120, 'chop', 'A mighty kick', shake(b('hammerArm', 1.4), b('bigImpact', 0.9, { at: 0.15 })));
attack('viceGrip', 'Vice Grip', 'normal', 'hit', 55, 'chomp', 'Pinches hard', at(b('crushGrip', 0.9, { tint: '#e8e8e8' })));
attack('firePunch', 'Fire Punch', 'fire', 'hit', 75, 'punch', 'Burning fist', at(b('bulletPunch', 1, { tint: '#ff8a3a' }), b('fireBurst', 0.9, { at: 0.08 })), { status: status('burn', 4, 0.1) });
attack('thunderPunch', 'Thunder Punch', 'electric', 'hit', 75, 'punch', 'Shocking fist', at(b('bulletPunch', 1, { tint: '#ffe23c' }), b('discharge', 0.8, { at: 0.08 })), { status: status('paralysis', 3, 0.1) });
attack('selfDestruct', 'Self-Destruct', 'normal', 'nova', 200, 'stomp', 'Blows up; the user faints', { ring: [{ a: 'smoke', s: 1.3, n: 10 }], hit: [b('explosionFx', 2.2)], shake: true }, { friendly: true, faints: true, radius: 3.2 });
attack('shadowPunch', 'Shadow Punch', 'ghost', 'hit', 60, 'punch', 'A fist from the dark, never misses', at(b('shadowSneak', 1), b('bulletPunch', 0.9, { at: 0.08, tint: '#8a5ac8' })), { sure: true });
attack('feintAttack', 'Feint Attack', 'dark', 'hit', 60, 'lunge', 'Sneaks up; never misses', at(b('feintHit', 1.1), b('smokePurple', 0.6, { at: 0.05 })), { sure: true });
attack('aerialAce', 'Aerial Ace', 'flying', 'hit', 60, 'dive', 'Too fast to dodge', at(b('airSlash', 1.2, { tint: '#fff2b0' }), b('flash', 0.6, { at: 0.08 })), { sure: true });
attack('thrash', 'Thrash', 'normal', 'hit', 120, 'flurry', 'Rampages, then gets confused', shake(b('doubleHit', 1.2), b('flurry', 1, { at: 0.1, tint: '#ff9a7a' })), { selfStatus: status('confusion', 4) });
attack('outrage', 'Outrage', 'dragon', 'hit', 120, 'flurry', 'Dragon rampage, then confused', shake(b('dragonRush', 1.3), b('dracoBoom', 0.8, { at: 0.15 })), { selfStatus: status('confusion', 4) });
attack('furyAttack', 'Fury Attack', 'normal', 'hit', 15, 'peck', 'Jabs 2 to 5 times', at(b('megahorn', 0.5), b('impact', 0.4, { at: 0.05 })), { times: [2, 5] });
attack('doubleSlap', 'Double Slap', 'normal', 'hit', 15, 'swipe', 'Slaps 2 to 5 times', at(b('doubleHit', 0.7, { tint: '#ffd0d8' })), { times: [2, 5] });
attack('spikeCannon', 'Spike Cannon', 'normal', 'shot', 20, 'recoil', 'Spikes, 2 to 5 times', fly({ a: 'stinger', n: 2, s: 1.1, speed: 14, aim: true, tint: '#e8e8d0' }, b('poisonSpike', 0.6, { tint: '#ffffff' })), { times: [2, 5] });
attack('boneRush', 'Bone Rush', 'ground', 'hit', 25, 'flurry', 'Bone strikes, 2 to 5 times', at(b('rockSmash', 0.6, { tint: '#fff8e0' }), b('puffBrown', 0.5)), { times: [2, 5] });
attack('furySwipes', 'Fury Swipes', 'normal', 'hit', 18, 'swipe', 'Claws 2 to 5 times', at(b('furySwipes', 1)), { times: [2, 5] });
attack('barrage', 'Barrage', 'normal', 'shot', 15, 'toss', 'Throws things 2 to 5 times', fly({ a: 'egg', s: 0.7, speed: 11, arc: 0.9, spin: 6 }, b('eggBlast', 0.5)), { times: [2, 5] });
attack('cometPunch', 'Comet Punch', 'normal', 'hit', 18, 'punch', 'Punches 2 to 5 times', at(b('bulletPunch', 0.8), b('star', 0.9, { at: 0.05 })), { times: [2, 5] });
attack('icicleSpear', 'Icicle Spear', 'ice', 'shot', 25, 'recoil', 'Icicles, 2 to 5 times', fly({ a: 'iceChunk', s: 1.1, speed: 15, aim: true }, b('iceBurst', 0.5)), { times: [2, 5] });
attack('boneClub', 'Bone Club', 'ground', 'hit', 65, 'chop', 'Clubs the foe; may flinch', at(b('rockSmash', 1, { tint: '#fff8e0' }), b('starBurst', 0.6, { at: 0.1 })), { status: status('flinch', 0.9, 0.1) });
attack('headbutt', 'Headbutt', 'normal', 'hit', 70, 'charge', 'May make the foe flinch', at(b('ironHead', 0.9, { tint: '#ffe8c8' }), b('starBurst', 0.5, { at: 0.1 })), { status: status('flinch', 0.9, 0.3) });
attack('waterfall', 'Waterfall', 'water', 'hit', 80, 'jump', 'Charges up like a waterfall', at(b('waterSpoutUp', 1.5), b('splash', 1, { at: 0.15 })), { status: status('flinch', 0.9, 0.2) });
attack('rollingKick', 'Rolling Kick', 'fighting', 'hit', 60, 'tail', 'A spinning kick', at(b('flurry', 0.8), b('waveRing', 0.8, { at: 0.08, tint: '#ffcaa0' })), { status: status('flinch', 0.9, 0.3) });
attack('payDay', 'Pay Day', 'normal', 'shot', 40, 'recoil', 'Scatters coins you keep', fly({ a: 'lightYellow', n: 3, s: 0.8, speed: 12, arc: 0.6, spin: 10 }, b('sparkleRse', 0.9, { tint: '#ffe23c' })), { coins: 8 });
attack('fissure', 'Fissure', 'ground', 'hit', 60, 'stomp', 'Splits the ground: one-hit KO, often misses', shake(b('fissure', 1.6), b('puffBrown', 1, { at: 0.2 })), { ohko: 0.3, cooldown: 18, range: 3 });
attack('hornDrill', 'Horn Drill', 'normal', 'hit', 60, 'charge', 'One-hit KO, often misses', shake(b('gyroBall', 1.2), b('megahorn', 1.2, { at: 0.1 })), { ohko: 0.3, cooldown: 18 });
attack('guillotine', 'Guillotine', 'normal', 'hit', 60, 'chomp', 'One-hit KO, often misses', shake(b('xScissor', 1.5, { tint: '#ff8a8a' }), b('crushGrip', 1, { at: 0.2 })), { ohko: 0.3, cooldown: 18 });
attack('superFang', 'Super Fang', 'normal', 'hit', 0, 'chomp', 'Halves the foe\'s HP', at(b('crunch', 1), b('flash', 0.5, { at: 0.2, tint: '#ff6a6a' })), { fixed: 'half', cooldown: 10, power: 1 });
attack('wrap', 'Wrap', 'normal', 'hit', 15, 'lunge', 'Squeezes and holds', at(b('grassKnot', 1, { tint: '#d8b8ff' })), { status: status('bind', 4), cooldown: 8 });
attack('sandTomb', 'Sand Tomb', 'ground', 'shot', 35, 'toss', 'Traps in whirling sand', fly({ a: 'sandWhirl', s: 0.8, speed: 8 }, b('sandTomb', 1.3)), { status: status('bind', 4), cooldown: 8 });
attack('bind', 'Bind', 'normal', 'hit', 15, 'lunge', 'Coils round and holds', at(b('cottonSpore', 0.8, { tint: '#c8a070' }), b('impact', 0.5, { at: 0.2 })), { status: status('bind', 5), cooldown: 8 });
attack('clamp', 'Clamp', 'water', 'hit', 35, 'chomp', 'Shuts its shell on the foe', at(b('crunch', 0.9, { tint: '#9ad0ff' }), b('bubble', 0.8, { at: 0.15 })), { status: status('bind', 4), cooldown: 8 });
attack('slash', 'Slash', 'normal', 'hit', 70, 'swipe', 'Often a critical hit', at(b('slash', 1.5), b('impact', 0.5, { at: 0.1 })), { crit: 0.3 });
attack('crabhammer', 'Crabhammer', 'water', 'hit', 100, 'chop', 'Hammer claw, often critical', shake(b('hammerArm', 1.2, { tint: '#8ac8ff' }), b('aquaSplash', 1.4, { at: 0.12 })), { crit: 0.3 });
attack('crossChop', 'Cross Chop', 'fighting', 'hit', 100, 'chop', 'Two crossed chops, often critical', shake(b('chop', 1.5), b('xScissor', 1, { at: 0.1, tint: '#ffd0a0' })), { crit: 0.3 });
attack('bonemerang', 'Bonemerang', 'ground', 'shot', 50, 'toss', 'A bone that hits going and returning', fly({ a: 'rock', s: 1, speed: 12, arc: 0.8, spin: 16, tint: '#fff8e0' }, b('rockSmash', 0.6)), { times: [2, 2] });
attack('doubleKick', 'Double Kick', 'fighting', 'hit', 30, 'flurry', 'Kicks twice', at(b('doubleHit', 1, { tint: '#ffb070' })), { times: [2, 2] });
attack('jumpKick', 'Jump Kick', 'fighting', 'hit', 100, 'jump', 'Leaping kick; hurts itself if it misses', at(b('skyUppercut', 1.1), b('impact', 0.8, { at: 0.12 })), { crash: 0.1 });
attack('highJumpKick', 'High Jump Kick', 'fighting', 'hit', 130, 'jump', 'A huge leaping kick; risky', shake(b('skyUppercut', 1.5), b('bigImpact', 0.9, { at: 0.12 })), { crash: 0.15 });
attack('takeDown', 'Take Down', 'normal', 'hit', 90, 'charge', 'A reckless charge; some recoil', shake(b('headSmash', 1), b('smoke', 0.8, { y: -0.5 })), { recoil: 0.25 });
attack('submission', 'Submission', 'fighting', 'hit', 80, 'roll', 'Grapples; some recoil', at(b('armThrust', 1.2), b('smokeBrown', 0.9, { y: -0.4 })), { recoil: 0.25 });
attack('constrict', 'Constrict', 'normal', 'hit', 10, 'lash', 'May slow the foe', at(b('powerWhip', 0.7, { tint: '#d0b8e8' })), { foe: { spd: -1 }, chance: 0.1 });
attack('skyAttack', 'Sky Attack', 'flying', 'hit', 140, 'dive', 'Charges up, then crashes down', shake(b('skyAttack', 1.5), b('starBurst', 1, { at: 0.2 })), { windup: 1.4, crit: 0.2 });
attack('dizzyPunch', 'Dizzy Punch', 'normal', 'hit', 70, 'punch', 'May confuse', at(b('dizzy', 1.1)), { status: status('confusion', 4, 0.2) });
attack('twineedle', 'Twineedle', 'bug', 'shot', 25, 'recoil', 'Two stingers; may poison', fly({ a: 'stinger', n: 2, s: 1, speed: 13, gap: 0.1, aim: true, tint: '#d8ff8a' }, b('poisonSpike', 0.8)), { times: [2, 2], status: status('poison', 3, 0.2) });
attack('vitalThrow', 'Vital Throw', 'fighting', 'hit', 70, 'tail', 'Slow, sure throw', at(b('armThrust', 0.9, { tint: '#ffcf8a' }), b('puffBrown', 1, { at: 0.2, y: -0.4 })), { sure: true, windup: 0.5 });
attack('rage', 'Rage', 'normal', 'hit', 20, 'charge', 'Attack rises each use', at(b('impact', 0.8, { tint: '#ff5a4a' }), b('ringRed', 0.8, { at: 0.05 })), { self: { atk: 1 }, cooldown: 4 });
attack('seismicToss', 'Seismic Toss', 'fighting', 'hit', 0, 'jump', 'Damage grows with level', shake(b('waveRing', 1.6, { tint: '#ffd8a8' }), b('rockBits', 1, { n: 4, spread: 1.4 })), { fixed: 'level', power: 1, cooldown: 8 });
attack('counter', 'Counter', 'fighting', 'hit', 0, 'punch', 'Pays back the last hit, doubled', at(b('payback', 1.2, { tint: '#ffb070' })), { fixed: 'counter', power: 1, cooldown: 7 });
attack('flail', 'Flail', 'normal', 'hit', 50, 'flurry', 'Stronger when hurt', at(b('flurry', 0.9, { tint: '#d8d8d8' })), { desperate: true });
attack('reversal', 'Reversal', 'fighting', 'hit', 55, 'flurry', 'Much stronger when hurt', shake(b('superpower', 1), b('flurry', 0.8, { at: 0.1 })), { desperate: true });
attack('falseSwipe', 'False Swipe', 'normal', 'hit', 40, 'swipe', 'Always leaves 1 HP', at(b('slash', 1, { tint: '#c8c8c8' })), { spare: true });
attack('extremeSpeed', 'Extreme Speed', 'normal', 'hit', 80, 'charge', 'Strikes in an instant', at(b('flash', 1.1), b('bigImpact', 0.6, { at: 0.05 })), { quick: true });
attack('quickAttack', 'Quick Attack', 'normal', 'hit', 40, 'charge', 'A very fast tackle', at(b('flash', 0.7), b('puff', 0.7, { y: -0.4 })), { quick: true });
attack('machPunch', 'Mach Punch', 'fighting', 'hit', 40, 'punch', 'A very fast punch', at(b('bulletPunch', 0.9, { tint: '#ffd0a0' }), b('flash', 0.4)), { quick: true });
attack('covet', 'Covet', 'normal', 'hit', 60, 'lunge', 'Sweet-talks coins out of the foe', at(b('thiefHit', 0.9, { tint: '#ffb8d8' }), b('charm', 0.6, { at: 0.1 })), { coins: 5 });
attack('furyCutter', 'Fury Cutter', 'bug', 'hit', 40, 'swipe', 'Doubles each time it is used', at(b('furyCutter', 1)), { ramp: true, cooldown: 3 });
attack('flameWheel', 'Flame Wheel', 'fire', 'hit', 60, 'roll', 'Rolls in a ring of fire', at(b('flameWheel', 1.3), b('fireBurst', 0.6, { at: 0.12 })), { status: status('burn', 4, 0.1) });
attack('magnitude', 'Magnitude', 'ground', 'nova', 70, 'stomp', 'A quake of random strength', { ring: [{ a: 'puffBrown', s: 0.9, n: 12 }], hit: [b('earthPower', 1.6)], shake: true }, { friendly: true, random: [0.4, 1.9] });
attack('pursuit', 'Pursuit', 'dark', 'hit', 40, 'lunge', 'Double on a moving foe', at(b('knockOff', 0.9, { tint: '#8a6ac8' })), { chase: true });
attack('rapidSpin', 'Rapid Spin', 'normal', 'hit', 50, 'roll', 'Spins free of traps', at(b('gyroBall', 0.9, { tint: '#ffffff' }), b('puff', 0.8, { y: -0.4 })), { shed: true });
attack('meteorMash', 'Meteor Mash', 'steel', 'hit', 90, 'punch', 'May raise Attack', shake(b('bulletPunch', 1.2, { tint: '#d0e0ff' }), b('starBurst', 1, { at: 0.08 })), { self: { atk: 1 }, chance: 0.2 });
attack('skullBash', 'Skull Bash', 'normal', 'hit', 130, 'charge', 'Tucks in, then rams', shake(b('headSmash', 1.4), b('bigImpact', 1, { at: 0.12 })), { windup: 1.3, self: { def: 1 } });
attack('stomp', 'Stomp', 'normal', 'hit', 65, 'chop', 'May make the foe flinch', at(b('hammerArm', 0.8, { tint: '#d8c0a0' }), b('puffBrown', 0.8, { y: -0.5 })), { status: status('flinch', 0.9, 0.3) });
attack('fakeOut', 'Fake Out', 'normal', 'hit', 40, 'lunge', 'The foe flinches', at(b('feintHit', 0.8, { tint: '#fff0b0' }), b('ring', 0.8)), { status: status('flinch', 1.4), quick: true, cooldown: 10 });
attack('superpower', 'Superpower', 'fighting', 'hit', 120, 'charge', 'Huge; Attack and Defense drop after', shake(b('superpower', 1.5)), { self: { atk: -1, def: -1 } });
attack('revenge', 'Revenge', 'fighting', 'hit', 60, 'punch', 'Double if just hit', at(b('payback', 1, { tint: '#ff7a5a' })), { revenge: true });
attack('brickBreak', 'Brick Break', 'fighting', 'hit', 75, 'chop', 'Smashes through screens', at(b('chop', 1.1, { tint: '#ffd8b0' }), b('rockBits', 0.8, { n: 3, spread: 1 })), { breaks: true });
attack('knockOff', 'Knock Off', 'dark', 'hit', 65, 'swipe', 'Knocks down the foe\'s Defense', at(b('knockOff', 1.2)), { foe: { def: -1 } });
attack('endeavor', 'Endeavor', 'normal', 'hit', 0, 'charge', 'Cuts the foe\'s HP to match yours', at(b('doubleHit', 1, { tint: '#ff9090' }), b('ringRed', 1)), { fixed: 'endeavor', power: 1, cooldown: 12 });
attack('lowKick', 'Low Kick', 'fighting', 'hit', 60, 'swipe', 'Sweeps the legs; may flinch', at(b('doubleHit', 0.8, { y: -0.5, tint: '#d8a878' }), b('puffBrown', 0.7, { y: -0.6 })), { status: status('flinch', 0.9, 0.3) });
attack('doubleEdge', 'Double-Edge', 'normal', 'hit', 120, 'charge', 'A reckless blow; heavy recoil', shake(b('lastResort', 1), b('bigImpact', 0.9, { at: 0.1 })), { recoil: 0.33 });
attack('skyUppercut', 'Sky Uppercut', 'fighting', 'hit', 85, 'jump', 'An uppercut that lifts off', at(b('skyUppercut', 1.2, { tint: '#ffc890' }), b('gustRing', 0.9, { at: 0.1 })));
attack('naturalGift', 'Natural Gift', 'normal', 'shot', 80, 'toss', 'Draws power from nature', fly({ a: 'petal', n: 3, s: 0.8, speed: 11, spin: 8 }, b('sparkle', 1.5)));
attack('feintStrike', 'Feint', 'normal', 'hit', 30, 'lunge', 'Hits through Protect', at(b('feintHit', 1)), { pierce: true, quick: true });
attack('fling', 'Fling', 'dark', 'shot', 60, 'toss', 'Hurls something heavy', fly({ a: 'metalBall', s: 0.8, speed: 10, arc: 1.3, spin: 8, tint: '#8a7aa8' }, b('smokePurple', 0.9)));
attack('lastResort', 'Last Resort', 'normal', 'hit', 140, 'flurry', 'Everything it has left', shake(b('lastResort', 1.6), b('starBurst', 1, { at: 0.15, tint: '#fff0a0' })), { cooldown: 14 });
attack('bounce', 'Bounce', 'flying', 'hit', 85, 'jump', 'Leaps high and drops; may paralyze', shake(b('waveRing', 1.4, { tint: '#bfe8ff' }), b('puff', 1.2, { y: -0.4 })), { status: status('paralysis', 3, 0.3), windup: 0.6 });

// ---- thrown and fired attacks -------------------------------------------------------------
attack('hyperVoice', 'Hyper Voice', 'normal', 'nova', 90, 'hop', 'A shout all around', { ring: [{ a: 'musicNotes', s: 0.8, n: 12 }], hit: [b('uproar', 1.4)], shake: true });
attack('smog', 'Smog', 'poison', 'shot', 30, 'recoil', 'Filthy gas; often poisons', fly({ a: 'smokePurple', n: 3, s: 0.8, speed: 8, gap: 0.09 }, b('smokePurple', 1.3)), { status: status('poison', 3, 0.4) });
attack('sludge', 'Sludge', 'poison', 'shot', 65, 'toss', 'Thrown muck; may poison', fly({ a: 'sludge', s: 1, speed: 10, arc: 0.8 }, b('gunkHit', 0.9)), { status: status('poison', 3, 0.3) });
attack('absorb', 'Absorb', 'grass', 'shot', 20, 'recoil', 'Drains a little HP', fly({ a: 'lightPink', n: 2, s: 0.6, speed: 9, tint: '#9aff7a' }, b('leechSprout', 0.8)), { drain: 0.5, cooldown: 4 });
attack('megaDrain', 'Mega Drain', 'grass', 'shot', 40, 'recoil', 'Drains HP', fly({ a: 'energyBall', s: 0.7, speed: 10 }, b('healOrder', 0.9, { tint: '#9aff7a' })), { drain: 0.5 });
attack('gigaDrain', 'Giga Drain', 'grass', 'shot', 75, 'float', 'Drains a lot of HP', fly({ a: 'energyBall', n: 3, s: 0.8, speed: 11, gap: 0.08 }, b('energyHit', 1.2), b('sparkleRse', 1, { at: 0.1, tint: '#a8ff8a' })), { drain: 0.5 });
attack('powderSnow', 'Powder Snow', 'ice', 'nova', 40, 'float', 'Snow all around; may freeze', { ring: [{ a: 'hail', s: 0.6, n: 12 }], hit: [b('iceRse', 1.4)] }, { status: status('freeze', 2, 0.1), radius: 2.6 });
attack('zapCannon', 'Zap Cannon', 'electric', 'shot', 120, 'recoil', 'A slow cannon that paralyzes', fly({ a: 'lightBall', s: 1.6, speed: 7 }, b('chargeHit', 1.4), b('discharge', 1, { at: 0.1 })), { status: status('paralysis', 3), windup: 0.8 });
attack('dreamEater', 'Dream Eater', 'psychic', 'shot', 100, 'float', 'Only on a sleeping foe; drains', fly({ a: 'smokePurple', s: 0.7, speed: 7, tint: '#ff9ae0' }, b('darkVoid', 1), b('sleepZ', 1, { at: 0.2 })), { drain: 0.5, asleepOnly: true });
attack('magicalLeaf', 'Magical Leaf', 'grass', 'shot', 60, 'spin', 'Glowing leaves that never miss', fly({ a: 'magicLeaf', n: 4, s: 0.9, speed: 12, gap: 0.07, spin: 9 }, b('flash', 0.7, { tint: '#d8ffb0' })), { sure: true });
attack('petalDance', 'Petal Dance', 'grass', 'nova', 120, 'spin', 'A storm of petals, then confused', { ring: [{ a: 'petal', s: 1, n: 14 }], hit: [b('petal', 2)] }, { selfStatus: status('confusion', 4) });
attack('triAttack', 'Tri Attack', 'normal', 'shot', 80, 'float', 'Burn, freeze or paralysis', fly({ a: 'triAttack', s: 1.1, speed: 11, spin: 7 }, b('flashRelease', 1)), { randomStatus: ['burn', 'freeze', 'paralysis'] });
attack('sheerCold', 'Sheer Cold', 'ice', 'shot', 60, 'brace', 'One-hit KO, often misses', fly({ a: 'icyWind', n: 3, s: 1, speed: 9, gap: 0.1 }, b('sheerCold', 1.8)), { ohko: 0.3, cooldown: 18 });
attack('auroraBeam', 'Aurora Beam', 'ice', 'line', 65, 'brace', 'A rainbow beam; may lower Attack', fly({ a: 'iceBall', n: 16, s: 0.6, speed: 13, gap: 0.03, wob: 0.4, tint: '#c8a8ff' }, b('iceFangFx', 0.9, { tint: '#d8c8ff' })), { foe: { atk: -1 }, chance: 0.1 });
attack('icyWind', 'Icy Wind', 'ice', 'nova', 55, 'flap', 'A cold gust that slows', { ring: [{ a: 'icyWind', s: 0.8, n: 10 }], hit: [b('gustBlue', 1.5)] }, { foe: { spd: -1 } });
attack('bubbleBeam', 'Bubble Beam', 'water', 'line', 65, 'brace', 'A jet of bubbles; may slow', fly({ a: 'bubble', n: 18, s: 0.9, speed: 11, gap: 0.03, wob: 0.8 }, b('brine', 1)), { foe: { spd: -1 }, chance: 0.1 });
attack('acid', 'Acid', 'poison', 'blast', 40, 'toss', 'Splashes; may lower Defense', fly({ a: 'acid', s: 0.9, speed: 9, arc: 1 }, b('acid', 1.5)), { foe: { def: -1 }, chance: 0.1 });
attack('signalBeam', 'Signal Beam', 'bug', 'line', 75, 'brace', 'A weird beam; may confuse', fly({ a: 'signalBeam', n: 14, s: 0.7, speed: 13, gap: 0.03 }, b('attackOrder', 0.9)), { status: status('confusion', 4, 0.1) });
attack('hyperBeam', 'Hyper Beam', 'normal', 'line', 150, 'brace', 'Enormous beam, then must rest', { travel: { a: 'flashRelease', n: 22, s: 1.1, speed: 14, gap: 0.022, tint: '#ffd880' }, hit: [b('explosionFx', 1)], shake: true }, { selfStatus: status('flinch', 2.2), cooldown: 15, range: 7, width: 1.2 });
attack('nightShade', 'Night Shade', 'ghost', 'shot', 0, 'float', 'Damage grows with level', fly({ a: 'darkPulse', s: 0.8, speed: 8 }, b('shadowForce', 1.3, { tint: '#6a4ab8' })), { fixed: 'level', power: 1, cooldown: 8 });
attack('snore', 'Snore', 'normal', 'nova', 50, 'hop', 'Only while asleep', { ring: [{ a: 'sleepZ', s: 0.9, n: 9 }], hit: [b('roarCloud', 1.4)] }, { whileAsleep: true, radius: 2.6 });
attack('sonicBoom', 'Sonic Boom', 'normal', 'shot', 0, 'recoil', 'Always the same damage', fly({ a: 'vacuumWave', s: 1, speed: 15 }, b('ring', 1.4, { tint: '#c8f0ff' })), { fixed: 'boom', power: 1, cooldown: 6 });
attack('ancientPower', 'Ancient Power', 'rock', 'shot', 60, 'float', 'May raise all its stats', fly({ a: 'rock', n: 3, s: 1.2, speed: 10, gap: 0.1, arc: 0.7, tint: '#c8b8a0' }, b('stoneEdge', 0.9)), { self: { atk: 1, def: 1, spd: 1 }, chance: 0.1 });
attack('silverWind', 'Silver Wind', 'bug', 'nova', 60, 'flap', 'Scales on the wind; may raise stats', { ring: [{ a: 'gustRing', s: 0.8, n: 10 }], hit: [b('sparkleRse', 2, { tint: '#e8f8ff' })] }, { self: { atk: 1, def: 1, spd: 1 }, chance: 0.1 });
attack('mirrorCoat', 'Mirror Coat', 'psychic', 'shot', 0, 'float', 'Reflects the last hit, doubled', fly({ a: 'mirrorShot', s: 1, speed: 12 }, b('flash', 1.4, { tint: '#ffb0f0' })), { fixed: 'counter', power: 1, cooldown: 7 });
attack('futureSight', 'Future Sight', 'psychic', 'shot', 120, 'float', 'Strikes a few moments later', { hit: [b('miracleEye', 1.2), b('psychoBoost', 1.4, { at: 0.2 })] }, { later: 2.5 });
attack('uproar', 'Uproar', 'normal', 'nova', 90, 'hop', 'A racket that wakes everyone', { ring: [{ a: 'uproar', s: 0.7, n: 10 }], hit: [b('roarCloud', 1.8)] }, { wakes: true });
attack('spitUp', 'Spit Up', 'normal', 'shot', 80, 'recoil', 'Stronger for each Stockpile', fly({ a: 'octazooka', s: 1.1, speed: 12, tint: '#e8d8c0' }, b('superImpact', 0.9)), { stored: true });

// ---- raising your own stats ---------------------------------------------------------------
trick('meditate', 'Meditate', 'psychic', 'self', 'float', 'Attack up', at(b('psychUp', 0.8, { tint: '#ffb8e8' }), b('ring', 1.2)), { self: { atk: 1 } });
trick('sharpen', 'Sharpen', 'normal', 'self', 'spin', 'Attack up', at(b('flash', 1, { tint: '#dff2ff' }), b('psychoCut', 0.6)), { self: { atk: 1 } });
trick('swordsDance', 'Swords Dance', 'normal', 'self', 'spin', 'Attack way up', at(b('swordsDance', 1.4)), { self: { atk: 2 }, cooldown: 14 });
trick('growth', 'Growth', 'normal', 'self', 'hop', 'Attack up', at(b('sparkle', 2, { tint: '#9aff7a' }), b('ringGreen', 1)), { self: { atk: 1 } });
trick('harden', 'Harden', 'normal', 'self', 'brace', 'Defense up', at(b('harden', 1.2)), { self: { def: 1 } });
trick('defenseCurl', 'Defense Curl', 'normal', 'self', 'roll', 'Curls up: Defense up', at(b('defendOrder', 0.9, { tint: '#e8e8e8' })), { self: { def: 1 } });
trick('acidArmor', 'Acid Armor', 'poison', 'self', 'brace', 'Defense way up', at(b('acid', 1.2), b('ringBlue', 1, { tint: '#c88aff' })), { self: { def: 2 }, cooldown: 14 });
trick('barrier', 'Barrier', 'psychic', 'self', 'brace', 'Defense way up', at(b('protect', 1, { tint: '#ffb0f0' })), { self: { def: 2 }, cooldown: 14 });
trick('amnesia', 'Amnesia', 'psychic', 'self', 'float', 'Forgets its worries: Defense way up', at(b('confuseRay', 0.9, { y: 0.5 }), b('ring', 1.4, { tint: '#ffd8f8' })), { self: { def: 2 }, cooldown: 14 });
trick('cosmicPower', 'Cosmic Power', 'psychic', 'self', 'float', 'Defense up', at(b('wish', 1.2), b('sparkleRse', 1.2, { tint: '#b8a8ff' })), { self: { def: 2 }, cooldown: 14 });
trick('calmMind', 'Calm Mind', 'psychic', 'self', 'float', 'Attack and Defense up', at(b('psychoShift', 0.8), b('ringBlue', 1.2)), { self: { atk: 1, def: 1 }, cooldown: 12 });
trick('dragonDance', 'Dragon Dance', 'dragon', 'self', 'spin', 'Attack and speed up', at(b('dragonRings', 1.4)), { self: { atk: 1, spd: 1 }, cooldown: 12 });
trick('agility', 'Agility', 'psychic', 'self', 'hop', 'Speed way up', at(b('flash', 0.8), b('gustBlue', 0.9)), { self: { spd: 2 }, cooldown: 12 });
trick('doubleTeam', 'Double Team', 'normal', 'self', 'tail', 'Harder to hit', at(b('puff', 1, { n: 4, spread: 1.6 })), { self: { eva: 1 } });
trick('minimize', 'Minimize', 'normal', 'self', 'brace', 'Shrinks: much harder to hit', at(b('puffPink', 0.7), b('ring', 0.5)), { self: { eva: 2 }, cooldown: 14 });
trick('focusEnergy', 'Focus Energy', 'normal', 'self', 'brace', 'Critical hits more often', at(b('focusEnergy', 1.3)), { self: { crit: 2 }, cooldown: 14 });
trick('bellyDrum', 'Belly Drum', 'normal', 'self', 'stomp', 'Spends half its HP: Attack maxed', at(b('bellyDrum', 1.4)), { self: { atk: 3 }, costs: 0.5, cooldown: 20 });

// ---- healing and protecting yourself ------------------------------------------------------
trick('recover', 'Recover', 'normal', 'self', 'float', 'Heals half its HP', at(b('healGlow', 1.2)), { mend: 0.5, cooldown: 16 });
trick('softBoiled', 'Soft-Boiled', 'normal', 'self', 'hop', 'Heals half its HP', at(b('softBoiled', 1.2)), { mend: 0.5, cooldown: 16 });
trick('synthesis', 'Synthesis', 'grass', 'self', 'float', 'Heals; more in sunshine', at(b('sparkle', 2.4), b('healOrder', 1, { tint: '#b8ff8a' })), { mend: 0.4, sunny: true, cooldown: 16 });
trick('moonlight', 'Moonlight', 'fairy', 'self', 'float', 'Heals by the moon', at(b('moon', 0.9, { y: 1.2 }), b('moonGlow', 1.4)), { mend: 0.4, cooldown: 16 });
trick('rest', 'Rest', 'psychic', 'self', 'brace', 'Sleeps and heals fully', at(b('sleepZ', 1.3), b('healGlow', 0.9, { at: 0.2 })), { mend: 1, selfStatus: status('sleep', 5), cooldown: 20 });
trick('protect', 'Protect', 'normal', 'self', 'brace', 'Nothing can hurt it for a moment', at(b('protect', 1.3)), { guarded: 2.6, cooldown: 12 });
trick('detect', 'Detect', 'fighting', 'self', 'brace', 'Sees attacks coming: untouchable briefly', at(b('miracleEye', 1), b('protect', 0.8, { tint: '#ffd0a0' })), { guarded: 2.2, cooldown: 11 });
trick('endure', 'Endure', 'normal', 'self', 'brace', 'Cannot fall below 1 HP for a while', at(b('focusEnergy', 0.9, { tint: '#ff9a7a' }), b('ringRed', 1)), { endure: 6, cooldown: 14 });
trick('substitute', 'Substitute', 'normal', 'self', 'hop', 'Spends HP on a decoy that takes hits', at(b('puff', 1.8), b('smoke', 1, { at: 0.1 })), { costs: 0.25, decoy: 0.25, cooldown: 16 });
trick('destinyBond', 'Destiny Bond', 'ghost', 'self', 'float', 'Whoever knocks it out falls too', at(b('curse', 1.2), b('shadowForce', 0.8, { at: 0.2 })), { bond: 8, cooldown: 18 });
trick('grudge', 'Grudge', 'ghost', 'self', 'float', 'Whoever knocks it out is sealed', at(b('willOWisp', 1.2, { n: 3, spread: 1.4, tint: '#b88aff' })), { grudge: 10, cooldown: 18 });
trick('charge', 'Charge', 'electric', 'self', 'brace', 'Next Electric move is doubled', at(b('chargeUp', 1.3), b('chargeGlow', 1, { at: 0.2 })), { powerUp: 'electric', self: { def: 1 } });
trick('stockpile', 'Stockpile', 'normal', 'self', 'brace', 'Stores power (up to 3)', at(b('puffBrown', 0.8, { n: 3, spread: 1.2 }), b('ring', 0.9, { tint: '#e8d8a8' })), { stock: 1, self: { def: 1 }, cooldown: 6 });
trick('swallow', 'Swallow', 'normal', 'self', 'hop', 'Heals with stored power', at(b('healGlow', 1, { tint: '#ffe0a8' })), { swallow: true, cooldown: 8 });
trick('refresh', 'Refresh', 'normal', 'self', 'hop', 'Cures its own conditions', at(b('waterSport', 1.2), b('sparkle', 1.2, { at: 0.1 })), { cure: true });
trick('splash', 'Splash', 'normal', 'self', 'hop', 'Does nothing at all', at(b('splash', 1)), { nothing: true, cooldown: 3 });
trick('teleport', 'Teleport', 'psychic', 'self', 'float', 'Warps away from danger', at(b('flashRelease', 1.2, { tint: '#ffb8f0' }), b('puffPink', 1, { at: 0.1 })), { warp: true, cooldown: 10 });
trick('batonPass', 'Baton Pass', 'normal', 'self', 'toss', 'Hands its stat boosts to a friend', at(b('starBurst', 0.8), b('ringGreen', 1.2)), { pass: true });
trick('psychUp', 'Psych Up', 'normal', 'self', 'float', 'Copies a foe\'s stat boosts', at(b('psychUp', 1.4)), { copyStats: true });
trick('rolePlay', 'Role Play', 'psychic', 'shot', 'hop', 'Copies the foe\'s ability', fly({ a: 'miracleEye', s: 0.9, speed: 10 }, b('psyHit', 0.8, { tint: '#ffe0a0' })), { copyAbility: true });
trick('recycle', 'Recycle', 'normal', 'self', 'spin', 'Restores a little HP and its nerve', at(b('healOrder', 0.8, { tint: '#d8f0a8' })), { mend: 0.2, cure: true, cooldown: 14 });
trick('conversion', 'Conversion', 'normal', 'self', 'spin', 'Takes the type of its first move', at(b('triAttack', 1.2)), { retype: 'move' });
trick('conversion2', 'Conversion 2', 'normal', 'self', 'spin', 'Takes a type that resists the last hit', at(b('triAttack', 1, { tint: '#8affd8' }), b('ring', 1.2, { at: 0.1 })), { retype: 'resist' });
trick('camouflage', 'Camouflage', 'normal', 'self', 'brace', 'Blends in: type of the ground', at(b('smokeBrown', 1.2), b('puff', 0.8, { at: 0.1, tint: '#a8e08a' })), { retype: 'ground', self: { eva: 1 } });
trick('followMe', 'Follow Me', 'normal', 'self', 'hop', 'Foes attack it instead', at(b('musicNotes', 1.4, { tint: '#ffe86a' }), b('ringRed', 1.3)), { taunt: 8 });
trick('lockOn', 'Lock-On', 'normal', 'self', 'brace', 'Next moves cannot miss', at(b('circleRed', 1.4)), { aim: 2 });
trick('mindReader', 'Mind Reader', 'normal', 'self', 'brace', 'Next moves cannot miss', at(b('miracleEye', 1.1, { tint: '#9ae8ff' }), b('circleBlue', 1.2)), { aim: 2 });

// ---- your whole side ------------------------------------------------------------------------
trick('lightScreen', 'Light Screen', 'psychic', 'party', 'float', 'Ranged hits on your side are softened', at(b('safeguard', 1, { tint: '#fff08a' })), { screen: 'light', cooldown: 18 });
trick('reflect', 'Reflect', 'psychic', 'party', 'float', 'Contact hits on your side are softened', at(b('safeguard', 1, { tint: '#8ac8ff' })), { screen: 'reflect', cooldown: 18 });
trick('safeguard', 'Safeguard', 'normal', 'party', 'float', 'Your side cannot get conditions', at(b('safeguard', 1.2)), { screen: 'safeguard', cooldown: 18 });
trick('mist', 'Mist', 'ice', 'party', 'float', 'Your stats cannot be lowered', at(b('smoke', 1.4, { tint: '#dff4ff' }), b('iceRse', 0.8, { at: 0.2 })), { screen: 'mist', cooldown: 18 });
trick('haze', 'Haze', 'ice', 'party', 'brace', 'Wipes all stat changes on the field', at(b('smoke', 2, { tint: '#c8d0e0' })), { haze: true, cooldown: 14 });
trick('aromatherapy', 'Aromatherapy', 'grass', 'party', 'spin', 'Cures your side\'s conditions', at(b('petal', 1.4), b('sparkle', 1.4, { at: 0.2, tint: '#ffd0f0' })), { cure: true, cooldown: 16 });
trick('helpingHand', 'Helping Hand', 'normal', 'party', 'hop', 'Cheers your side on: Attack up', at(b('doubleHit', 0.5, { y: 0.8, tint: '#ffe86a' }), b('sparkleRse', 1)), { team: { atk: 1 }, cooldown: 12 });
trick('rainDance', 'Rain Dance', 'water', 'party', 'spin', 'Rain: Water up, Fire down', at(b('rain', 1.6, { y: 1 }), b('weatherWater', 1, { at: 0.2 })), { weather: 'rain', cooldown: 20 });
trick('sunnyDay', 'Sunny Day', 'fire', 'party', 'float', 'Sunshine: Fire up, Water down', at(b('lightYellow', 1.8, { y: 1.4 }), b('flash', 1.2, { at: 0.2, tint: '#ffd860' })), { weather: 'sun', cooldown: 20 });
trick('sandstorm', 'Sandstorm', 'rock', 'party', 'spin', 'Sand that wears down most Pokémon', at(b('sandWhirl', 1.8), b('sandTomb', 1, { at: 0.2 })), { weather: 'sand', cooldown: 20 });
trick('mudSport', 'Mud Sport', 'ground', 'party', 'roll', 'Electric moves weakened', at(b('mudBombHit', 1.2), b('puffBrown', 1, { n: 3, spread: 1.5 })), { weather: 'mud', cooldown: 18 });
trick('waterSport', 'Water Sport', 'water', 'party', 'spin', 'Fire moves weakened', at(b('waterSport', 1.8)), { weather: 'wet', cooldown: 18 });

// ---- every foe nearby -----------------------------------------------------------------------
trick('growl', 'Growl', 'normal', 'foes', 'hop', 'Lowers foes\' Attack', { ring: [{ a: 'roarCloud', s: 0.5, n: 8 }], hit: [b('ringRed', 0.8)] }, { foe: { atk: -1 } });
trick('leer', 'Leer', 'normal', 'foes', 'brace', 'Lowers foes\' Defense', { ring: [{ a: 'flash', s: 0.4, n: 8 }], hit: [b('miracleEye', 0.7, { tint: '#ff6a6a' })] }, { foe: { def: -1 } });
trick('tailWhip', 'Tail Whip', 'normal', 'foes', 'tail', 'Lowers foes\' Defense', { ring: [{ a: 'puff', s: 0.5, n: 8 }], hit: [b('ringBlue', 0.8)] }, { foe: { def: -1 } });
trick('sweetScent', 'Sweet Scent', 'normal', 'foes', 'spin', 'Foes are easier to hit', { ring: [{ a: 'petal', s: 0.5, n: 10 }], hit: [b('puffPink', 0.8)] }, { foe: { eva: -1 } });
trick('poisonGas', 'Poison Gas', 'poison', 'foes', 'brace', 'Poisons foes nearby', { ring: [{ a: 'smokePurple', s: 0.9, n: 10 }], hit: [b('crossPoisonBubbles', 0.9)] }, { status: status('poison', 5, 0.8), radius: 3 });
trick('perishSong', 'Perish Song', 'normal', 'foes', 'hop', 'Foes who hear it fall after 12 seconds', { ring: [{ a: 'musicNotes', s: 0.7, n: 12 }], hit: [b('curse', 0.9)] }, { status: status('perish', 12), cooldown: 30 });
trick('roar', 'Roar', 'normal', 'foes', 'stomp', 'Blows foes back', { ring: [{ a: 'roarTime', s: 0.7, n: 10 }], hit: [b('puff', 0.9)] }, { push: 3, status: status('flinch', 1.2), cooldown: 14 });
trick('whirlwind', 'Whirlwind', 'normal', 'foes', 'flap', 'Blows foes back', { ring: [{ a: 'gust', s: 0.7, n: 10 }], hit: [b('gustRing', 0.9)] }, { push: 4, cooldown: 14 });
trick('imprison', 'Imprison', 'psychic', 'foes', 'brace', 'Foes cannot use their skills', { ring: [{ a: 'circlePurple', s: 0.5, n: 8 }], hit: [b('curse', 0.8, { tint: '#ff8ae0' })] }, { status: status('disable', 6), cooldown: 18 });

// ---- one foe -------------------------------------------------------------------------------
trick('sing', 'Sing', 'normal', 'shot', 'hop', 'Sings the foe to sleep', fly({ a: 'musicNotes', n: 4, s: 0.7, speed: 7, gap: 0.14, arc: 0.4 }, b('sleepZ', 1.1)), { status: status('sleep', 5, 0.6) });
trick('lovelyKiss', 'Lovely Kiss', 'normal', 'shot', 'hop', 'A kiss that puts to sleep', fly({ a: 'lovelyKiss', s: 0.7, speed: 8 }, b('sleepZ', 1.1, { tint: '#ffa8d0' })), { status: status('sleep', 5, 0.75) });
trick('spore', 'Spore', 'grass', 'shot', 'spin', 'Spores that always put to sleep', fly({ a: 'spore', n: 3, s: 0.8, speed: 7, gap: 0.1 }, b('cottonSpore', 1.2)), { status: status('sleep', 5), cooldown: 14 });
trick('poisonPowder', 'Poison Powder', 'poison', 'shot', 'spin', 'Poisons the foe', fly({ a: 'spore', n: 3, s: 0.7, speed: 8, gap: 0.08, tint: '#c88aff' }, b('crossPoisonBubbles', 0.9)), { status: status('poison', 6, 0.8) });
trick('stunSpore', 'Stun Spore', 'grass', 'shot', 'spin', 'Paralyzes the foe', fly({ a: 'spore', n: 3, s: 0.7, speed: 8, gap: 0.08, tint: '#ffe86a' }, b('spark', 1)), { status: status('paralysis', 5, 0.8) });
trick('glare', 'Glare', 'normal', 'shot', 'brace', 'A stare that paralyzes', fly({ a: 'flash', s: 0.6, speed: 16, tint: '#ffe23c' }, b('miracleEye', 1, { tint: '#ffd23c' })), { status: status('paralysis', 5, 0.8) });
trick('supersonic', 'Supersonic', 'normal', 'shot', 'hop', 'Confuses with sound', fly({ a: 'ring', n: 5, s: 0.6, speed: 9, gap: 0.09, tint: '#a8e8ff' }, b('dizzy', 0.9)), { status: status('confusion', 5, 0.6) });
trick('confuseRay', 'Confuse Ray', 'ghost', 'shot', 'float', 'A strange light that confuses', fly({ a: 'willOWisp', s: 0.8, speed: 7, tint: '#ffe86a' }, b('confuseRay', 1.3)), { status: status('confusion', 5) });
trick('sweetKiss', 'Sweet Kiss', 'fairy', 'shot', 'hop', 'A kiss that confuses', fly({ a: 'sweetKiss', s: 0.8, speed: 8, arc: 0.5 }, b('charm', 0.9)), { status: status('confusion', 5, 0.75) });
trick('willOWisp', 'Will-O-Wisp', 'fire', 'shot', 'float', 'Ghostly flames that burn', fly({ a: 'willOWisp', n: 3, s: 0.9, speed: 8, gap: 0.12, wob: 0.7, tint: '#8ab8ff' }, b('fireBurst', 0.7, { tint: '#9ac8ff' })), { status: status('burn', 6, 0.85) });
trick('yawn', 'Yawn', 'normal', 'shot', 'float', 'The foe dozes off a little later', fly({ a: 'bubble', s: 1.1, speed: 6 }, b('sleepZ', 0.7)), { status: status('drowsy', 3) });
trick('leechSeed', 'Leech Seed', 'grass', 'shot', 'toss', 'A seed that drains the foe', fly({ a: 'bulletSeed', s: 0.8, speed: 8, arc: 1.2 }, b('leechSprout', 1.2)), { status: status('seed', 10, 0.9) });
trick('disable', 'Disable', 'normal', 'shot', 'brace', 'The foe cannot use its skills', fly({ a: 'circlePurple', s: 0.5, speed: 10 }, b('curse', 0.8)), { status: status('disable', 5) });
trick('encore', 'Encore', 'normal', 'shot', 'hop', 'The foe can only repeat its basic attack', fly({ a: 'musicNotes', s: 0.8, speed: 9, tint: '#8affb8' }, b('starBurst', 0.7)), { status: status('disable', 5) });
trick('spite', 'Spite', 'ghost', 'shot', 'float', 'Slows the foe\'s recharging', fly({ a: 'darkPulse', s: 0.5, speed: 9, tint: '#c86aff' }, b('smokePurple', 0.8)), { stall: 8 });
trick('meanLook', 'Mean Look', 'normal', 'shot', 'brace', 'The foe cannot move away', fly({ a: 'miracleEye', s: 0.6, speed: 10, tint: '#6a4a8a' }, b('circlePurple', 1.2)), { status: status('bind', 8) });
trick('block', 'Block', 'normal', 'shot', 'brace', 'Bars the foe\'s way', fly({ a: 'metalBall', s: 0.6, speed: 11 }, b('protect', 0.7, { tint: '#ff7a7a' })), { status: status('bind', 8) });
trick('nightmare', 'Nightmare', 'ghost', 'shot', 'float', 'Hurts a sleeping foe over time', fly({ a: 'shadowBall', s: 0.6, speed: 8, tint: '#ff6ac8' }, b('darkVoid', 0.8)), { status: status('nightmare', 8), asleepOnly: true });
trick('curse', 'Curse', 'ghost', 'shot', 'brace', 'Ghosts curse the foe; others grow strong but slow', fly({ a: 'curse', s: 0.8, speed: 9 }, b('curse', 1.3)), { curse: true, cooldown: 14 });
trick('sandAttack', 'Sand Attack', 'ground', 'shot', 'swipe', 'Lowers the foe\'s accuracy', fly({ a: 'puffBrown', n: 4, s: 0.5, speed: 10, gap: 0.05, arc: 0.5 }, b('sandWhirl', 0.8)), { foe: { acc: -1 } });
trick('smokescreen', 'Smokescreen', 'normal', 'shot', 'recoil', 'Lowers the foe\'s accuracy', fly({ a: 'smoke', n: 3, s: 0.6, speed: 9, gap: 0.07, tint: '#6a6a70' }, b('smoke', 1.5, { tint: '#6a6a70' })), { foe: { acc: -1 } });
trick('kinesis', 'Kinesis', 'psychic', 'shot', 'float', 'Bends a spoon: accuracy down', fly({ a: 'sparkleRse', s: 0.8, speed: 9, spin: 12 }, b('psyHit', 0.7, { tint: '#e8e8ff' })), { foe: { acc: -1 } });
trick('screech', 'Screech', 'normal', 'shot', 'hop', 'Defense way down', fly({ a: 'vacuumWave', n: 3, s: 0.6, speed: 12, gap: 0.08, tint: '#ffb0b0' }, b('uproar', 0.8)), { foe: { def: -2 } });
trick('metalSound', 'Metal Sound', 'steel', 'shot', 'hop', 'Defense way down', fly({ a: 'ring', n: 4, s: 0.5, speed: 11, gap: 0.07, tint: '#c8d0e0' }, b('metalBurst', 0.8)), { foe: { def: -2 } });
trick('fakeTears', 'Fake Tears', 'dark', 'shot', 'hop', 'Defense way down', fly({ a: 'waterDrop', n: 3, s: 0.6, speed: 9, gap: 0.1, arc: 0.7 }, b('ringBlue', 0.8)), { foe: { def: -2 } });
trick('charm', 'Charm', 'fairy', 'shot', 'hop', 'Attack way down', fly({ a: 'charm', s: 0.7, speed: 8, arc: 0.4 }, b('lightPink', 1.2)), { foe: { atk: -2 } });
trick('featherDance', 'Feather Dance', 'flying', 'shot', 'flap', 'Attack way down', fly({ a: 'feather', n: 5, s: 0.9, speed: 9, gap: 0.08, wob: 0.8 }, b('feather', 1.2, { n: 4, spread: 1.4, fall: 0.6 })), { foe: { atk: -2 } });
trick('tickle', 'Tickle', 'normal', 'shot', 'swipe', 'Attack and Defense down', fly({ a: 'feather', n: 2, s: 0.6, speed: 10, tint: '#ffd8e8' }, b('musicNotes', 0.7, { tint: '#ffb8d0' })), { foe: { atk: -1, def: -1 } });
trick('scaryFace', 'Scary Face', 'normal', 'shot', 'brace', 'Speed way down', fly({ a: 'shadowSneak', s: 0.6, speed: 12 }, b('shadowForce', 0.7, { tint: '#c84a4a' })), { foe: { spd: -2 } });
trick('swagger', 'Swagger', 'normal', 'shot', 'hop', 'Confuses but raises the foe\'s Attack', fly({ a: 'star', s: 1, speed: 9, tint: '#ff8a3a' }, b('dizzy', 0.8), b('ringRed', 0.8, { at: 0.1 })), { status: status('confusion', 5), foe: { atk: 2 } });
trick('flatter', 'Flatter', 'dark', 'shot', 'hop', 'Confuses but raises the foe\'s Attack', fly({ a: 'flatter', s: 0.8, speed: 9 }, b('flatter', 1.1)), { status: status('confusion', 5), foe: { atk: 1 } });
trick('foresight', 'Foresight', 'normal', 'shot', 'brace', 'The foe can no longer dodge', fly({ a: 'miracleEye', s: 0.5, speed: 12 }, b('circleYellow', 1)), { reveal: true });
trick('odorSleuth', 'Odor Sleuth', 'normal', 'shot', 'hop', 'Sniffs the foe out: no more dodging', fly({ a: 'puffPink', n: 3, s: 0.4, speed: 9, gap: 0.1, tint: '#d8f0c8' }, b('circleGreen', 1)), { reveal: true });
trick('trick', 'Trick', 'psychic', 'shot', 'spin', 'Swaps stat changes with the foe', fly({ a: 'psychoShift', s: 0.6, speed: 10, spin: 8 }, b('flashRelease', 0.8)), { swapStats: true });
trick('memento', 'Memento', 'dark', 'shot', 'brace', 'Faints; the foe\'s Attack drops sharply', fly({ a: 'willOWisp', s: 1.2, speed: 7, tint: '#8a6ac8' }, b('darkVoid', 1.2)), { foe: { atk: -3 }, faints: true });
trick('spikes', 'Spikes', 'ground', 'shot', 'toss', 'Leaves spikes where the foe stands', fly({ a: 'stinger', n: 4, s: 0.8, speed: 8, gap: 0.05, arc: 1.4, tint: '#b8b8c0' }, b('stoneEdge', 0.7, { tint: '#b8b8c0' })), { hazard: 12 });

// ---- borrowing moves -----------------------------------------------------------------------
trick('metronome', 'Metronome', 'normal', 'self', 'spin', 'Uses a random move', at(b('musicNotes', 0.8), b('sparkleRse', 1.2, { at: 0.1 })), { borrow: 'random', cooldown: 7 });
trick('mimic', 'Mimic', 'normal', 'shot', 'hop', 'Copies the foe\'s move', { hit: [b('psychUp', 0.8, { tint: '#8affb0' })] }, { borrow: 'target', cooldown: 7 });
trick('mirrorMove', 'Mirror Move', 'flying', 'shot', 'flap', 'Uses the foe\'s move back at it', { hit: [b('mirrorShot', 0.9)] }, { borrow: 'target', cooldown: 7 });
trick('copycat', 'Copycat', 'normal', 'shot', 'hop', 'Copies the foe\'s move', { hit: [b('doubleHit', 0.7, { tint: '#c8a8ff' })] }, { borrow: 'target', cooldown: 7 });
trick('meFirst', 'Me First', 'normal', 'shot', 'lunge', 'Uses the foe\'s move first, stronger', { hit: [b('flash', 0.8, { tint: '#ffd860' })] }, { borrow: 'target', boost: 1.5, cooldown: 9 });
trick('sleepTalk', 'Sleep Talk', 'normal', 'self', 'brace', 'While asleep, uses one of its moves', at(b('sleepZ', 1)), { borrow: 'own', whileAsleep: true, cooldown: 6 });
trick('transform', 'Transform', 'normal', 'shot', 'brace', 'Becomes a copy of the foe', { hit: [b('puffPink', 1.4), b('flashRelease', 1, { at: 0.15 })] }, { transform: true, cooldown: 30 });
trick('ingrain', 'Ingrain', 'grass', 'self', 'stomp', 'Takes root: heals over time but cannot move', at(b('grassKnot', 1.4), b('leechSprout', 0.9, { at: 0.2 })), { root: 12, cooldown: 18 });

// ---- moves the Johto Pokemon brought ----------------------------------------------------------
trick('spiderWeb', 'Spider Web', 'bug', 'shot', 'recoil', 'The foe cannot move away', fly({ a: 'webBall', s: 0.9, speed: 10 }, b('web', 1.4)), { status: status('bind', 6) });
trick('cottonSpore', 'Cotton Spore', 'grass', 'foes', 'spin', 'Fluff slows foes right down', { ring: [{ a: 'spore', s: 0.5, n: 10 }], hit: [b('cottonSpore', 1.1)] }, { foe: { spd: -2 }, cooldown: 12 });
trick('taunt', 'Taunt', 'dark', 'shot', 'hop', 'Goads the foe: its skills recharge slowly', fly({ a: 'roarCloud', s: 0.5, speed: 11, tint: '#c86a6a' }, b('ringRed', 1)), { stall: 8 });
trick('painSplit', 'Pain Split', 'normal', 'shot', 'float', 'Shares HP evenly with the foe', fly({ a: 'darkPulse', s: 0.6, speed: 9, tint: '#ff9ac8' }, b('curse', 1)), { split: true, cooldown: 14 });
trick('sketch', 'Sketch', 'normal', 'shot', 'hop', 'Copies the foe\'s move', { hit: [b('psychUp', 0.8, { tint: '#ffe08a' })] }, { borrow: 'target', cooldown: 7 });
trick('wish', 'Wish', 'normal', 'party', 'float', 'A wish that heals your side', at(b('wish', 1.4), b('sparkleRse', 1.4, { at: 0.2 })), { mendAll: 0.25, cooldown: 18 });
trick('healBell', 'Heal Bell', 'normal', 'party', 'spin', 'Cures your side\'s conditions', at(b('healBell', 1.3), b('musicNotes', 1.2, { at: 0.15 })), { cure: true, cooldown: 16 });
trick('morningSun', 'Morning Sun', 'normal', 'self', 'float', 'Heals; more in sunshine', at(b('lightYellow', 1.6, { y: 1 }), b('healGlow', 1, { at: 0.15 })), { mend: 0.4, sunny: true, cooldown: 16 });
trick('milkDrink', 'Milk Drink', 'normal', 'self', 'hop', 'Heals half its HP', at(b('milkDrink', 1.2), b('healGlow', 0.8, { at: 0.15 })), { mend: 0.5, cooldown: 16 });
trick('ironDefense', 'Iron Defense', 'steel', 'self', 'brace', 'Defense way up', at(b('harden', 1.4, { tint: '#cfd8e8' }), b('shield', 1, { at: 0.15 })), { self: { def: 2 }, cooldown: 14 });
trick('howl', 'Howl', 'normal', 'self', 'brace', 'Attack up', at(b('roarCloud', 1.2), b('ringRed', 1.1, { at: 0.1 })), { self: { atk: 1 } });
attack('bulletSeed', 'Bullet Seed', 'grass', 'shot', 25, 'recoil', 'Seeds, 2 to 5 times', fly({ a: 'bulletSeed', n: 2, s: 1, speed: 14, aim: true }, b('leaf', 0.7)), { times: [2, 5] });
attack('beatUp', 'Beat Up', 'dark', 'hit', 25, 'flurry', 'Gangs up, 2 to 4 times', at(b('doubleHit', 0.9, { tint: '#8a7a9a' }), b('impact', 0.5, { at: 0.05 })), { times: [2, 4] });
attack('tripleKick', 'Triple Kick', 'fighting', 'hit', 25, 'flurry', 'Kicks three times', at(b('doubleHit', 1, { tint: '#ffd070' })), { times: [3, 3] });
attack('bide', 'Bide', 'normal', 'hit', 0, 'charge', 'Takes it, then pays it back double', shake(b('superImpact', 1.2), b('ringRed', 1, { at: 0.1 })), { fixed: 'counter', windup: 1, cooldown: 8 });
attack('hiddenPower', 'Hidden Power', 'normal', 'shot', 60, 'float', 'Orbs of hidden energy', fly({ a: 'energyBall', n: 3, s: 0.6, speed: 10, gap: 0.1, tint: '#d8e8ff' }, b('starBurst', 0.9)));
attack('present', 'Present', 'normal', 'shot', 60, 'toss', 'A gift: weak or very strong', fly({ a: 'egg', s: 0.9, speed: 9, arc: 1.1, spin: 5, tint: '#ff9ac8' }, b('explosionFx', 0.9)), { random: [0.3, 2] });
attack('octazooka', 'Octazooka', 'water', 'shot', 65, 'recoil', 'Ink shot; may lower accuracy', fly({ a: 'octazooka', s: 1.2, speed: 12 }, b('smoke', 1, { tint: '#4a4a6a' })), { foe: { acc: -1 }, chance: 0.5 });
attack('waterPulse', 'Water Pulse', 'water', 'shot', 60, 'brace', 'A pulse of water; may confuse', fly({ a: 'waterBall', s: 1, speed: 11 }, b('waveRing', 1.2)), { status: status('confusion', 3, 0.2) });
attack('aeroblast', 'Aeroblast', 'flying', 'line', 100, 'brace', 'A vortex of air; often critical', fly({ a: 'gust', n: 14, s: 0.9, speed: 14, gap: 0.03, wob: 0.5 }, b('airSlash', 1.4)), { crit: 0.2 });
attack('sacredFire', 'Sacred Fire', 'fire', 'blast', 100, 'toss', 'Holy flames; often burns', fly({ a: 'fireBurst', s: 1.2, speed: 10, arc: 0.8, tint: '#ffc860' }, b('fireBlast', 1.6)), { status: status('burn', 4, 0.5) });

// ---- the signature moves of the roles (see classes.js) --------------------------------------
attack('shadowSneak', 'Shadow Sneak', 'ghost', 'hit', 40, 'charge', 'Slips through the shadows to its target', at(b('shadowSneak', 1.2), b('impact', 0.6, { at: 0.06, tint: '#8a5ac8' })), { quick: true });
attack('aquaJet', 'Aqua Jet', 'water', 'hit', 40, 'charge', 'Rockets to its target in a jet of water', at(b('aquaSplash', 1.1), b('waveRing', 0.9, { at: 0.05 })), { quick: true });
trick('ragePowder', 'Rage Powder', 'bug', 'self', 'spin', 'Foes attack it instead', at(b('spore', 1.4, { n: 3, spread: 1.4, tint: '#ff9a9a' }), b('ringRed', 1.3, { at: 0.1 })), { taunt: 8, cooldown: 12 });
trick('nastyPlot', 'Nasty Plot', 'dark', 'self', 'float', 'Attack way up', at(b('darkPulse', 1.1), b('ringRed', 1, { at: 0.2, tint: '#a86aff' })), { self: { atk: 2 }, cooldown: 14 });
// Dash moves leap to the foe from a distance before they strike.
for (const id of ['quickAttack', 'extremeSpeed', 'machPunch', 'shadowSneak', 'aquaJet']) Object.assign(GAME_MOVES[id], { dash: true, range: 5 });
