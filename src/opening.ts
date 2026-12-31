import { FLOWERS } from './art/flowers';
import { get, nextPaint, prefersCalm, settle, wait } from './utils/dom';
import { world } from './world/state';

/* Flowers cover the screen, then part to show the map. A few stay on the edges. */

const PART_MS = 1350;

/** left %, top %, then which way it slides: -1, 0 or 1 across and down */
const CURTAIN = [
  [-20, -14, -1, -1],
  [52, -18, 1, -1],
  [-24, 28, -1, 0],
  [62, 24, 1, 0],
  [16, 14, 0, -1],
  [-16, 66, -1, 1],
  [54, 62, 1, 1],
  [18, 52, 0, 1],
];

export function hangFlowers(): void {
  const corners = [FLOWERS.white, FLOWERS.orange, FLOWERS.white, FLOWERS.orange];
  get('flowers').innerHTML = corners
    .map((src, i) => `<img src="${src}" class="${'abcd'[i]}" alt="" draggable="false">`)
    .join('');
  if (prefersCalm()) return;
  get('curtain').innerHTML = CURTAIN.map(([left, top, x, y], i) => {
    const src = i % 3 === 1 ? FLOWERS.white : FLOWERS.orange;
    const position = `left:${left}%;top:${top}%`;
    const slide = `--x:${x * 115}vmax;--y:${y * 105}vmax;--r:${i * 47}deg`;
    return `<img src="${src}" alt="" style="${position};${slide}">`;
  }).join('');
}

/** Waits until every picture on the page can be shown without a flash */
export const picturesReady = (): Promise<unknown> =>
  Promise.allSettled([...document.images].map((image) => image.decode()));

export const fontsReady = (): Promise<unknown> =>
  Promise.allSettled([
    document.fonts.load('800 16px Grandstander'),
    document.fonts.load('500 16px Mali'),
  ]);

/** Slides the flowers away. The map is already painted behind them, so nothing else has to work. */
export async function partFlowers(): Promise<void> {
  const curtain = get('curtain');
  const wasCovered = world.covered;
  world.covered = true;
  await settle(picturesReady(), 500);
  await nextPaint();
  curtain.classList.add('part');
  await wait(PART_MS);
  curtain.remove();
  world.covered = wasCovered;
}
