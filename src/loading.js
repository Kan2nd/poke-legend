// The loading screen (its markup is in index.html, its look in public/loading.css): shown while
// the game starts, and again while a battle fetches its pictures.

const TIPS = [
  'Drag a Pokémon onto an enemy to make it attack.',
  'Foes in water, lava or the air are out of melee reach. Bring ranged moves.',
  'Candy Dens pay EXP Candy. Feed it to anyone on the Team screen.',
  'Red shapes on the floor warn of a skill. Step out before they fill.',
  'Tall grass softens the hits you take, until fire burns it.',
  'Keys Q, W and E use moves; 1 to 4 pick a Pokémon; Space pauses.',
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createLoading() {
  const box = document.getElementById('loading');
  const bar = box.querySelector('.track');
  const text = box.querySelector('[data-out="text"]');
  const tip = box.querySelector('[data-out="tip"]');
  let shownAt = performance.now();
  let round = 0;

  const set = (message, share) => {
    text.textContent = message;
    bar.classList.toggle('busy', share === null);
    bar.firstElementChild.style.width = share === null ? '' : `${Math.round(share * 100)}%`;
    bar.setAttribute('aria-valuenow', share === null ? '' : String(Math.round(share * 100)));
  };

  function show(message) {
    shownAt = performance.now();
    tip.textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    box.classList.remove('done', 'failed');
    set(message, 0);
  }

  // Waits for every job, moving the bar as each one is done.
  async function track(message, jobs) {
    const mine = ++round;
    let done = 0;
    set(message, 0);
    return Promise.all(jobs.map((job) => Promise.resolve(job).then((value) => {
      done++;
      if (mine === round) set(message, done / jobs.length);
      return value;
    })));
  }

  // Stays long enough to be read rather than flashing past.
  async function hide(atLeast = 450) {
    set(text.textContent, 1);
    await wait(Math.max(150, atLeast - (performance.now() - shownAt)));
    box.classList.add('done');
  }

  function fail(message) {
    box.classList.remove('done');
    box.classList.add('failed');
    text.textContent = message;
  }

  tip.textContent = TIPS[0];
  return { show, track, hide, fail };
}
