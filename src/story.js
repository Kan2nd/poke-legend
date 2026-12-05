// Plays a scene: one speaker's line at a time in a text box over whatever is on screen.
// The words are in content/story.js; the box looks like the tutorial's (tutorial.css).
const LETTERS_PER_SECOND = 55;

export function createStory({ profile, sound }) {
  const box = document.createElement('div');
  box.id = 'tale';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Story');
  box.innerHTML = `<div class="story-box" tabindex="-1">
    <span class="story-name"></span>
    <img class="story-face" alt="" draggable="false" hidden>
    <p class="story-text" aria-live="polite"></p>
    <div class="story-foot"><span>Click or press Enter</span><button type="button" data-skip>Skip scene</button></div>
  </div>`;
  document.body.append(box);
  const part = (selector) => box.querySelector(selector);
  const line = part('.story-text');

  let scene = null; // { pages, at, full, shown, done }
  let typing = 0;
  let queue = Promise.resolve();

  function show(count) {
    scene.shown = Math.min(scene.full.length, count);
    line.textContent = scene.full.slice(0, scene.shown);
    if (scene.shown >= scene.full.length) clearInterval(typing);
  }

  function turn() {
    clearInterval(typing);
    const page = scene.pages[++scene.at];
    if (!page) { close(); return; }
    const [speaker, text, unit] = page;
    part('.story-name').textContent = speaker;
    const face = part('.story-face');
    face.hidden = !unit;
    if (unit) face.src = `/sprites/${scene.dexOf(unit)}/portrait.png`;
    box.classList.toggle('narrated', speaker === 'Story');
    scene.full = text.replaceAll('{partner}', scene.partner);
    const began = performance.now();
    show(0);
    typing = setInterval(() => show(Math.ceil(((performance.now() - began) / 1000) * LETTERS_PER_SECOND)), 30);
  }

  // First press finishes the sentence, the next one turns the page.
  function advance() {
    if (!scene) return;
    if (scene.shown < scene.full.length) show(scene.full.length);
    else { sound.play('click'); turn(); }
  }

  function close() {
    if (!scene) return;
    clearInterval(typing);
    const { done } = scene;
    scene = null;
    box.hidden = true;
    done();
  }

  box.addEventListener('click', (event) => {
    event.stopPropagation();
    if (event.target.closest('[data-skip]')) close();
    else advance();
  });
  // While a scene is open the keys are its own: nothing behind it should hear them.
  window.addEventListener('keydown', (event) => {
    if (!scene) return;
    event.stopImmediatePropagation();
    if (event.key === 'Tab') return;
    event.preventDefault();
    if (event.key === 'Escape') close();
    else if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) advance();
  }, true);

  // Resolves when the scene is over. Scenes asked for together play one after another.
  function play(pages, { partner = 'your partner', dexOf }) {
    if (!pages?.length) return Promise.resolve();
    queue = queue.then(() => new Promise((done) => {
      scene = { pages, at: -1, full: '', shown: 0, done, partner, dexOf };
      box.hidden = false;
      part('.story-box').focus({ preventScroll: true });
      turn();
    }));
    return queue;
  }

  // The same, but only the first time this one comes up.
  async function once(id, pages, options) {
    if (!pages?.length || profile.hasSeen(id)) return;
    await play(pages, options);
    profile.markSeen(id);
  }

  return { play, once, get open() { return Boolean(scene); } };
}
