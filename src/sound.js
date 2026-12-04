// Sound effects: recorded ones in public/sounds (see tools/fetch-sounds.mjs and CREDITS.md). Each
// move plays its own; M or the speaker button mutes.
const KEY = 'pokemon-legend:sound'; // kept apart from the save
const LOUDNESS = 0.7; // every file is brought to about this peak, as they were recorded unevenly
const LATE = 0.35; // a sound that took longer than this to load is not played after the fact

// Moves with no recording of their own borrow the nearest one.
export const BORROWED = {
  healpulse: 'recover', lifedew: 'recover', rest: 'recover', softheal: 'softboiled', embershot: 'ember',
  fireball: 'fireblast', thunderspark: 'spark', zapball: 'chargebeam', shockpulse: 'thundershock',
  magnetstorm: 'thunderbolt', gearshot: 'geargrind', ironram: 'irontail', laser: 'flashcannon',
  trilaser: 'triattack', psyorb: 'psybeam', mudball: 'mudshot', quake: 'earthquake', boulder: 'rockthrow',
  rockfall: 'rockslide', rockstorm: 'rockslide', shadowzone: 'shadowball', airstrike: 'airslash',
  icefield: 'blizzard', icebreath: 'icywind', bugswarm: 'bugbuzz', makeitrain: 'payday',
  highjumpkick: 'jumpkick', hypervoice: 'uproar', growl: 'roar', howl: 'roar', conversion2: 'conversion',
  mirrormove: 'mimic', copycat: 'mimic',
  hypnosis: 'confusion', // its own recording is silent
};

export const plainName = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

export function createSound(storage) {
  let context = null;
  let out = null;
  let moves = {}; // plain move name -> file
  let muted = storage?.getItem(KEY) === 'off';
  const recent = new Map();
  const loaded = new Map(); // file -> promise of { buffer, gain, skip }

  const listed = fetch('/sounds/manifest.json').then((r) => r.json()).then((list) => { moves = list; }).catch(() => {});

  // Browsers only let sound start after a click or a key.
  function wake() {
    if (!context) {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio();
      out = context.createGain();
      out.gain.value = 0.45;
      const limit = context.createDynamicsCompressor();
      out.connect(limit).connect(context.destination);
    }
    if (context.state === 'suspended') context.resume();
  }

  // How loud a recording is, and where its sound begins (some start with a stretch of silence).
  function measure(buffer) {
    let peak = 0;
    let first = buffer.length;
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const data = buffer.getChannelData(c);
      for (let i = 0; i < data.length; i++) {
        const size = Math.abs(data[i]);
        if (size > peak) peak = size;
        if (size > 0.02 && i < first) first = i;
      }
    }
    return { buffer, gain: peak ? Math.min(3, LOUDNESS / peak) : 1, skip: first < buffer.length ? first / buffer.sampleRate : 0 };
  }

  function load(file) {
    if (!loaded.has(file)) {
      loaded.set(file, fetch(`/sounds/${file}`)
        .then((r) => r.arrayBuffer())
        .then((bytes) => context.decodeAudioData(bytes))
        .then(measure)
        .catch(() => null));
    }
    return loaded.get(file);
  }

  // limit: the longest it may go on, fading out; rate: faster is higher.
  async function start(file, { volume = 1, limit = 1.6, rate = 1 } = {}) {
    const asked = context.currentTime;
    const sound = await load(file);
    if (!sound || context.currentTime - asked > LATE) return;
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = sound.buffer;
    source.playbackRate.value = rate;
    const level = context.createGain();
    const length = Math.min(limit, (sound.buffer.duration - sound.skip) / rate);
    level.gain.setValueAtTime(sound.gain * volume, now);
    level.gain.setValueAtTime(sound.gain * volume, now + Math.max(0, length - 0.2));
    level.gain.linearRampToValueAtTime(0, now + length);
    source.connect(level).connect(out);
    source.start(now, sound.skip);
    source.stop(now + length + 0.02);
  }

  const general = (name, options) => start(`general/${name}.wav`, options);
  const move = (name, options) => {
    const plain = plainName(name);
    const file = moves[BORROWED[plain]] ?? moves[plain] ?? moves.tackle;
    if (file) start(file, options);
  };

  const CUES = {
    // a move leaving; your own are louder than the enemies'
    cast({ move: used, enemy }) { move(used.name, { volume: enemy ? 0.5 : 0.9 }); },
    // a blow landing: heavier when super effective or critical, dull when not very
    hit({ multiplier = 1, critical }) {
      const kind = multiplier > 1 || critical ? 'hit_strong' : multiplier < 1 ? 'hit_weak' : 'hit';
      general(kind, { volume: 0.55, limit: 0.6 });
    },
    warn: () => general('charge', { volume: 0.4, limit: 0.7 }),
    heal: () => general('restore', { volume: 0.7 }),
    faint: () => general('faint', { volume: 0.6 }),
    rock: () => move('Rock Smash', { volume: 0.7, limit: 0.8 }),
    leaf: () => move('Razor Leaf', { volume: 0.5, limit: 0.6 }),
    burn: () => move('Ember', { volume: 0.4, limit: 0.8 }),
    // the moment a skill takes over the screen
    focus: () => general('shing', { volume: 0.7, limit: 0.8 }),
    arm: () => general('menu_open', { volume: 0.5 }),
    select: () => general('select', { volume: 0.4 }),
    click: () => general('select', { volume: 0.22, rate: 1.35, limit: 0.3 }), // any button
    win: () => general('level_up_fanfare', { volume: 0.6, limit: 4 }),
    lose: () => general('faint', { volume: 0.7, rate: 0.7, limit: 3 }),
  };

  function play(cue, detail = {}) {
    if (muted || !context || context.state !== 'running') return;
    // the same thing many times in one instant is one sound
    const key = `${cue}:${detail.move?.name ?? ''}`;
    const now = context.currentTime;
    if (now - (recent.get(key) ?? -1) < 0.07) return;
    recent.set(key, now);
    CUES[cue]?.(detail);
  }

  function setMuted(value) {
    muted = value;
    storage?.setItem(KEY, muted ? 'off' : 'on');
  }

  // The first click also fetches the general ones, so they are ready when wanted.
  async function ready() {
    wake();
    if (!context) return;
    await listed;
    for (const name of ['hit', 'hit_strong', 'hit_weak', 'faint', 'restore', 'shing', 'select', 'menu_open']) load(`general/${name}.wav`);
  }
  window.addEventListener('pointerdown', ready, true);
  window.addEventListener('keydown', ready, true);

  return {
    play,
    setMuted,
    get muted() { return muted; },
  };
}
