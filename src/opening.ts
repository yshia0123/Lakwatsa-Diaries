import { FLOWERS } from './art/flowers';
import { get, nextPaint, prefersCalm, settle, wait } from './utils/dom';
import { drawDesk, drawView, paperOnScreen } from './world/paint-map';
import { world } from './world/state';

/*
 * The opening: a folded paper map lies on the desk. It opens like a book, its outer thirds swing
 * out, and the landmarks pop up. The panels show the real map, so nothing jumps at the end.
 */

const READ_COVER_MS = 650;
const OPEN_MS = 800;
const SWING_MS = 850;
const SWING_GAP_MS = 130;
const GROW_MS = 700;
const POP_UP_MS = 1600;
const EASING = 'cubic-bezier(.45,.05,.35,1)';
/** How small the map is while it lies on the desk */
const ON_DESK = 0.74;

const body = document.body;

/** Waits until every picture on the page can be shown without a flash */
export const picturesReady = (): Promise<unknown> =>
  Promise.allSettled([...document.images].map((image) => image.decode()));

export const fontsReady = (): Promise<unknown> =>
  Promise.allSettled([
    document.fonts.load('800 16px Grandstander'),
    document.fonts.load('500 16px Mali'),
    document.fonts.load('400 16px Satisfy'),
  ]);

const COVER = `
  <div class="map-cover">
    <span class="plate">Lakwatsa<br>Diary</span>
    <img src="${FLOWERS.white}" alt="">
    <span class="script">Philippines</span>
  </div>`;

interface Panel {
  band: HTMLElement;
  flap: HTMLElement;
}

/**
 * Builds the map from six panels: three bands along the long side of the screen, each with a fixed
 * half and a flap that folds over it.
 */
function buildMap(curtain: HTMLElement): { map: HTMLElement; panels: Panel[] } {
  const [left, top, width, height] = paperOnScreen();
  const desk = document.createElement('canvas');
  desk.className = 'desk';
  drawDesk(desk);
  const tall = height > width;
  const size = tall ? [width / 2, height / 3] : [width / 3, height / 2];
  const map = document.createElement('div');
  map.className = `folded ${tall ? 'tall' : 'broad'}`;
  map.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;

  const createHalf = (column: number, row: number, name: string): HTMLElement => {
    const half = document.createElement('div');
    half.className = `half ${name}`;
    // A hair of overlap hides the seams
    half.style.cssText = `width:${size[0] + 0.5}px;height:${size[1] + 0.5}px`;
    const front = document.createElement('canvas');
    drawView(front, left + column * size[0], top + row * size[1], size[0] + 0.5, size[1] + 0.5);
    const crease = document.createElement('div');
    crease.className = 'crease';
    const back = document.createElement('div');
    back.className = 'reverse';
    half.append(front, crease, back);
    return half;
  };

  const panels = [0, 1, 2].map((index) => {
    const band = document.createElement('div');
    band.className = `band band-${index}`;
    band.style.cssText = tall
      ? `left:0;top:${index * size[1]}px;width:${width}px;height:${size[1]}px`
      : `top:0;left:${index * size[0]}px;height:${height}px;width:${size[0]}px`;
    const base = tall ? createHalf(0, index, 'base') : createHalf(index, 0, 'base');
    const flap = tall ? createHalf(1, index, 'flap') : createHalf(index, 1, 'flap');
    band.append(base, flap);
    return { band, flap };
  });
  const cover = panels[1].flap.querySelector('.reverse');
  if (cover) cover.innerHTML = COVER;
  const shadow = document.createElement('div');
  shadow.className = 'map-shadow';
  map.append(shadow, panels[1].band, panels[0].band, panels[2].band);
  curtain.append(desk, map);
  return { map, panels };
}

/** Plays the whole unfolding. A tap skips to the end. */
async function playUnfolding(curtain: HTMLElement): Promise<void> {
  const { map, panels } = buildMap(curtain);
  const tall = map.classList.contains('tall');
  const [left, top, width, height] = paperOnScreen();
  const animations: Animation[] = [];
  const play = (element: Element, frames: Keyframe[], delay: number, duration: number) => {
    const timing = { delay, duration, easing: EASING, fill: 'both' } as const;
    animations.push(element.animate(frames, timing));
  };

  // Bands fold along one direction and flaps along the other
  const bandTurn = (degrees: number) =>
    tall ? `rotateX(${degrees}deg)` : `rotateY(${-degrees}deg)`;
  const flapTurn = (degrees: number) =>
    tall ? `rotateY(${-degrees}deg)` : `rotateX(${degrees}deg)`;
  // Folded paper lies in layers: [fold direction of the band, its height, height of its flap]
  const layers = [
    [-1, 1, -3],
    [0, 0, 5],
    [1, 2, -1],
  ];
  const swingAt = READ_COVER_MS + OPEN_MS;
  panels.forEach(({ band, flap }, index) => {
    const [side, bandHeight, flapHeight] = layers[index];
    // A band that is folded over sees its flap turn the other way
    const direction = side ? -180 : 180;
    play(
      flap,
      [
        { transform: `translateZ(${flapHeight}px) ${flapTurn(direction)}` },
        { transform: `translateZ(0px) ${flapTurn(0)}` },
      ],
      READ_COVER_MS,
      OPEN_MS,
    );
    if (!side) return;
    play(
      band,
      [
        { transform: `translateZ(${bandHeight}px) ${bandTurn(side * 180)}` },
        { transform: `translateZ(0px) ${bandTurn(0)}` },
      ],
      swingAt + (side < 0 ? SWING_GAP_MS : 0),
      SWING_MS,
    );
  });

  // The map is moved to the middle of the screen: first its one visible panel, then all of it
  const centerX = world.width / 2 - left - width / 2;
  const centerY = world.height / 2 - top - height / 2;
  const foldedX = centerX + (tall ? (width / 4) * ON_DESK : 0);
  const foldedY = centerY + (tall ? 0 : (height / 4) * ON_DESK);
  const folded = `translate(${foldedX}px,${foldedY}px) scale(${ON_DESK}) rotate(-5deg)`;
  const open = `translate(${centerX}px,${centerY}px) scale(${ON_DESK}) rotate(-2deg)`;
  // The shadow grows with the part of the map that is open
  const shadow = map.querySelector('.map-shadow');
  const small = tall ? 'translate(-25%,0) scale(.48,.32)' : 'translate(0,-25%) scale(.32,.48)';
  const half = tall ? 'translate(0,0) scale(.98,.32)' : 'translate(0,0) scale(.32,.98)';
  if (shadow) {
    const swing = OPEN_MS + SWING_GAP_MS + SWING_MS;
    const frames = [
      { transform: `translateZ(-1px) ${small}`, offset: 0 },
      { transform: `translateZ(-1px) ${small}`, offset: (OPEN_MS * 0.5) / swing },
      { transform: `translateZ(-1px) ${half}`, offset: OPEN_MS / swing },
      // Waits until both outer bands have passed the upright position
      { transform: `translateZ(-1px) ${half}`, offset: (OPEN_MS + SWING_MS * 0.62) / swing },
      { transform: 'translateZ(-1px) translate(0,0) scale(.98,.98)', offset: 1 },
    ];
    play(shadow, frames, READ_COVER_MS, swing);
    animations[animations.length - 1].effect?.updateTiming({ easing: 'linear' });
  }
  const growAt = swingAt + SWING_MS - 150;
  const end = growAt + GROW_MS;
  play(
    map,
    [
      { transform: folded, offset: 0 },
      {
        transform: folded,
        offset: READ_COVER_MS / end,
      },
      { transform: open, offset: swingAt / end },
      { transform: open, offset: growAt / end },
      { transform: 'translate(0px,0px) scale(1) rotate(0deg)', offset: 1 },
    ].map((frame) => ({ ...frame, easing: EASING })),
    0,
    end,
  );
  animations[animations.length - 1].effect?.updateTiming({ easing: 'linear' });
  map.querySelectorAll('.crease').forEach((crease) => {
    play(crease, [{ opacity: 1 }, { opacity: 0 }], growAt, GROW_MS);
  });

  curtain.onpointerdown = () => animations.forEach((animation) => animation.finish());
  await Promise.allSettled(animations.map((animation) => animation.finished));
}

/** Unfolds the map over the finished one, then lets the landmarks pop up and the buttons appear */
export async function unfoldMap(): Promise<void> {
  const curtain = get('curtain');
  if (!prefersCalm()) {
    world.covered = true;
    await settle(picturesReady(), 500);
    await nextPaint();
    await playUnfolding(curtain);
  }
  curtain.remove();
  body.classList.replace('opening', 'landing');
  world.covered = body.classList.contains('reading');
  await wait(POP_UP_MS);
  body.classList.remove('landing');
}
