// The sprite catalog (sprites.html): every picture a battlefield can stand up, drawn as the
// game cuts it, so a broken or half-cut one is seen before it is used.
import { loadTiles, stamp, cutOut, square, trimBelow } from './tiles.js';
import { DECOR } from './content/decor.js';
import { THEMES } from './content/themes.js';
import { decorPicture } from './pictures.js';
import { drawPicture } from './pixelart.js';

const SCALE = 3;

function show(section, name, picture) {
  const figure = document.createElement('figure');
  const canvas = document.createElement('canvas');
  canvas.width = picture.width * SCALE;
  canvas.height = picture.height * SCALE;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const caption = document.createElement('figcaption');
  caption.textContent = `${name} (${picture.width / 16} x ${picture.height / 16})`;
  figure.append(canvas, caption);
  section.append(figure);
}

function section(title) {
  const heading = document.createElement('h2');
  heading.textContent = title;
  const row = document.createElement('div');
  row.className = 'row';
  document.querySelector('main').append(heading, row);
  return row;
}

await loadTiles();

const decor = section('Things behind and in a field');
for (const name of Object.keys(DECOR)) show(decor, name, decorPicture(name));

const seen = new Set();
const fields = section('Trees, rocks and other things of each theme');
const tall = section('Tall grass and flowers');
for (const [look, theme] of Object.entries(THEMES)) {
  const set = theme.set ?? 'general';
  const behind = [...(theme.behind ?? [theme.ground[0]]), 1, ...(set === 'general' ? [220, 217] : [])];
  const pictures = [['wall', theme.wall?.rows], ['sign', theme.sign], ...(theme.props ?? []).map((p, i) => [`prop ${i + 1}`, p.rows])];
  for (const [kind, rows] of pictures) {
    if (!rows) continue;
    const key = `${set}:${JSON.stringify(rows)}:${behind}`;
    if (seen.has(key)) continue;
    seen.add(key);
    show(fields, `${look} ${kind}`, theme.clean ? trimBelow(stamp(rows, set)) : cutOut(stamp(rows, set), behind, set));
  }
  if (theme.tall) show(tall, `${look} tall grass`, typeof theme.tall === 'string' ? drawPicture(theme.tall, [1, 1]) : cutOut(square(theme.tall, set), [theme.ground[0], 1], set));
  if (theme.flowers) show(tall, `${look} flowers`, square(theme.flowers[0], set));
  // things to break that are one square of a sheet
  if (theme.clean) for (const { kind, rows } of theme.breakables ?? []) show(fields, `${look} ${kind}`, stamp(rows, set));
}
document.body.dataset.ready = 'yes';
