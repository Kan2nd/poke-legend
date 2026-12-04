// The first battle: a short opening scene played on the real field, then a coach that walks
// through the controls one at a time. The practice enemies are weak, your Pokemon cannot
// faint, potions are free and nothing is added to or taken from the save.
import * as THREE from 'three';

// Shaped like a campaign level with one place and two waves, sent when the coach asks.
// hp and power replace the Pokemon's own; skills: [] means a plain attacker with no red zones.
const WAVES = [
  [{ unit: 'rattata', role: 'small', hp: 130, power: 0.5, skills: [] }],
  [{ unit: 'meowth', role: 'big', hp: 230, power: 0.4, skills: ['eggBomb'] }],
];
export const PRACTICE = {
  id: 'tutorial', number: '', name: 'First steps', look: 'route', step: 0, tier: 1,
  zones: [{ name: 'Practice', waves: WAVES, enemies: WAVES.flat() }],
};

const OPENING = [
  { enter: 'walkIn', text: () => 'Hello there! Welcome to the world of Pokémon. My name is Oak. People call me the Pokémon Professor.' },
  { text: (name) => `And this is your new partner, ${name}! The two of you are about to set out across Kanto.` },
  { text: (name) => `${name} will not wander off on its own. It goes where you send it and attacks what you choose.` },
  { enter: 'wave', text: () => 'Look, a wild Rattata! Perfect timing. Let me show you how a battle works.' },
];
const ENDING = [
  { text: (name) => `Well done! You and ${name} make a good team.` },
  { text: () => 'Every level you clear gives you an egg. The very first one holds a healer, so look after it.' },
  { text: () => 'Your journey starts now. Good luck out there!' },
];

export function createTutorial({ game, ui, field }) {
  const story = document.getElementById('story');
  const line = story.querySelector('.story-text');
  const coach = document.getElementById('coach');
  const out = (name) => coach.querySelector(`[data-out="${name}"]`);
  const arrow = document.getElementById('point');
  let lesson = null; // what the battle reads: { hold, keep }
  let scene = null; // { pages, at, shown, after }
  let step = -1;
  let praise = 0; // seconds left before the next lesson
  let note = {}; // whatever the current lesson remembers
  let finish = null; // called once, when the tutorial is over or skipped

  const hero = () => game.heroes[0];
  const foe = () => game.enemies.find((e) => !e.dead);
  const above = (unit) => unit && { world: game.head(unit) };
  const spot = (x, y, z) => ({ world: new THREE.Vector3(x, y, z) });
  const element = (selector) => {
    const node = document.querySelector(selector);
    return node && { node };
  };

  // The patch of tall grass closest to your Pokemon.
  function nearestGrass() {
    const here = field();
    let best = null;
    for (let x = -7; x <= 5; x += 0.5) {
      for (let z = -3; z <= 4; z += 0.5) {
        if (!here?.isGrass(x, z) || here.terrain.heightAt(x, z) > 0) continue;
        // the middle of a patch, not its edge
        if (![[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].every(([dx, dz]) => here.isGrass(x + dx, z + dz))) continue;
        const d = Math.hypot(x - hero().x, z - hero().z);
        if (!best || d < best.d) best = { d, x, z };
      }
    }
    return best;
  }
  const nearestProp = () => game.props.filter((p) => !p.dead)
    .sort((a, b) => Math.hypot(a.x - hero().x, a.z - hero().z) - Math.hypot(b.x - hero().x, b.z - hero().z))[0];

  const LESSONS = [
    {
      title: 'Attack',
      text: (name) => `Drag ${name} onto the Rattata. You can also click the Rattata while ${name} is selected.`,
      enter() { lesson.keep = true; lesson.hold = false; },
      point: () => above(foe()),
      done: () => !foe() || foe().hp < foe().maxHp,
    },
    {
      title: 'Use a move',
      text: () => 'Press Q, W or E, or tap a big move button. A used move needs time to recharge.',
      point: () => element('#moves button'),
      done: () => hero().def.skills.some((id) => hero().cooldowns[id] > 0),
    },
    {
      title: 'Finish it',
      text: (name) => `${name} keeps attacking the one you chose. Beat the Rattata!`,
      enter() { lesson.keep = false; },
      point: () => above(foe()),
      done: () => !foe(),
    },
    {
      title: 'Move around',
      text: (name) => `Click the tall grass to walk ${name} into it. Grass softens the hits you take.`,
      skip: () => !nearestGrass(),
      enter() { note.grass = nearestGrass(); },
      point: () => spot(note.grass.x, 0.9, note.grass.z),
      done: () => hero().inGrass && !hero().moving,
    },
    {
      title: 'Break things',
      text: (name) => `Drag ${name} onto the rock or the little tree. Some hide coins and potions.`,
      skip: () => !nearestProp(),
      enter() { game.props.forEach((p) => { p.hp = Math.min(p.hp, 14); }); },
      point: () => { const p = nearestProp(); return p && spot(p.x, p.groundY + 1.1, p.z); },
      done: () => game.props.some((p) => p.dead),
    },
    {
      title: 'Heal',
      text: (name) => `${name} is hurt. Drag a Potion from the top left onto ${name} or its card. These practice ones are free.`,
      enter() {
        hero().hp = Math.max(1, Math.round(hero().maxHp * 0.4));
        note.hp = hero().hp;
      },
      point: () => element('#supplies [data-kind="potion"]'),
      done: () => hero().hp > note.hp + hero().maxHp * 0.15,
    },
    {
      title: 'Dodge the red zone',
      text: (name) => `A red shape means an attack is coming. Click safe ground to move ${name} out before it fills.`,
      enter() { lesson.keep = true; game.sendWave(); },
      update() {
        // Have it throw soon after it arrives, and again soon after each miss.
        const enemy = foe();
        if (enemy && !enemy.entering && !note.ready) { enemy.cooldowns.eggBomb = 1.5; note.ready = true; }
      },
      point: () => null,
      done: () => note.dodged || !foe(),
    },
    {
      title: 'Your turn',
      text: () => 'You have it all. Finish the fight!',
      enter() { lesson.keep = false; },
      point: () => above(foe()),
      done: () => game.state === 'won',
    },
  ];

  const name = () => hero()?.name ?? 'your Pokémon';

  // ---- the scene with the text box --------------------------------------------
  function play(pages, after) {
    scene = { pages, at: -1, shown: 0, after };
    story.hidden = false;
    coach.hidden = arrow.hidden = true;
    document.body.classList.add('in-story');
    turn();
  }

  function turn() {
    scene.at++;
    const page = scene.pages[scene.at];
    if (!page) {
      const { after } = scene;
      scene = null;
      story.hidden = true;
      document.body.classList.remove('in-story');
      after();
      return;
    }
    if (page.enter === 'walkIn') game.walkIn();
    if (page.enter === 'wave') game.sendWave();
    scene.full = page.text(name());
    scene.shown = 0;
    line.textContent = '';
  }

  // First click finishes the sentence, the next one turns the page.
  function advance() {
    if (!scene) return;
    if (scene.shown < scene.full.length) {
      scene.shown = scene.full.length;
      line.textContent = scene.full;
    } else turn();
  }

  // ---- the coach ----------------------------------------------------------------
  function teach(index) {
    step = index;
    note = {};
    praise = 0;
    const current = LESSONS[step];
    if (!current) { stopCoach(); play(ENDING, end); return; }
    if (current.skip?.()) { teach(step + 1); return; }
    current.enter?.();
    coach.hidden = false;
    coach.classList.remove('good');
    out('count').textContent = `Lesson ${step + 1} of ${LESSONS.length}`;
    out('title').textContent = current.title;
    out('text').textContent = current.text(name());
  }

  function stopCoach() {
    coach.hidden = arrow.hidden = true;
    step = -1;
  }

  function aim(target) {
    arrow.hidden = !target;
    if (!target) return;
    if (target.node) {
      const box = target.node.getBoundingClientRect();
      // Beside the button, on whichever side has room.
      const left = box.left > window.innerWidth / 2;
      arrow.dataset.way = left ? 'right' : 'left';
      arrow.style.left = `${left ? box.left - 22 : box.right + 22}px`;
      arrow.style.top = `${box.top + box.height / 2}px`;
      return;
    }
    const at = ui.toScreen(target.world.clone());
    arrow.dataset.way = 'down';
    arrow.style.left = `${at.x}px`;
    arrow.style.top = `${at.y - 14}px`;
  }

  // Ends the tutorial, whether it was finished or skipped.
  function end() {
    const done = finish;
    stop();
    done?.();
  }

  // Puts everything away without carrying on (leaving the battle).
  function stop() {
    lesson = scene = finish = null;
    stopCoach();
    story.hidden = true;
    document.body.classList.remove('in-story', 'in-lesson');
  }

  story.addEventListener('click', (event) => {
    if (event.target.closest('[data-skip]')) end();
    else advance();
  });
  coach.querySelector('[data-skip]').addEventListener('click', end);
  window.addEventListener('keydown', (event) => {
    if (!scene || event.repeat) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); advance(); }
    if (event.key === 'Escape') end();
  });

  return {
    get active() { return Boolean(lesson); },
    get talking() { return Boolean(scene); },
    // Returns what to hand to game.start; then call begin() once the field is set up.
    prepare(onDone) {
      stop();
      lesson = { hold: true, keep: true };
      finish = onDone;
      document.body.classList.add('in-lesson');
      return lesson;
    },
    begin() { play(OPENING, () => teach(0)); },
    stop,
    // An enemy's red zone has just landed.
    landed(caught) {
      if (step < 0 || !('ready' in note)) return;
      if (!caught) { note.dodged = true; return; }
      out('text').textContent = 'Caught! Another one is coming. Move as soon as you see the red shape.';
      const enemy = foe();
      if (enemy) enemy.cooldowns.eggBomb = 2.5;
    },
    update(dt) {
      if (!lesson) return;
      if (scene) {
        if (scene.shown < scene.full.length) {
          scene.shown = Math.min(scene.full.length, scene.shown + dt * 45);
          line.textContent = scene.full.slice(0, Math.floor(scene.shown));
        }
        return;
      }
      const current = LESSONS[step];
      if (!current || !hero()) return;
      if (praise > 0) {
        if ((praise -= dt) <= 0) teach(step + 1);
        return;
      }
      current.update?.();
      aim(current.point());
      if (current.done()) {
        // The last one leads straight into the closing words.
        if (step === LESSONS.length - 1) { teach(step + 1); return; }
        praise = 1.2;
        arrow.hidden = true;
        coach.classList.add('good');
        out('title').textContent = 'Nice!';
      }
    },
  };
}
