import { FLOWERS } from './art/flowers';
import { get, isWide, nextPaint, prefersCalm, settle } from './utils/dom';
import { world } from './world/state';

/*
 * The 3D notebook that slides over the map. Its cover and pages turn all the way around the metal
 * rings, like a real spiral notebook: up and over on a phone, to the left on a laptop.
 */

export type NotebookSize = 'half' | 'full';

const sheet = get('sheet');
const book = get('book');
const page = get('page');
const cover = get('cover');
const cast = get('cast');

/** Far enough around the rings to be hidden behind the back board */
const BEHIND = 274;
const COVER_MS = 900;
const COVER_DELAY = 220;
const PAGE_MS = 950;
/** Matches the slide in notebook.css */
const SLIDE_MS = 500;
/** Gentle at both ends, and never fast enough to look like it skips */
const TURN_EASING = 'cubic-bezier(.36,.08,.6,.94)';

/** How far something has turned around the rings, in degrees */
const turned = (degrees: number): string =>
  isWide() ? `rotateY(${-degrees}deg)` : `rotateX(${degrees}deg)`;

let restTimer = 0;

/**
 * Call this when the notebook starts to move. It turns on 3D, and keeps the map still because
 * redrawing it would make pages stutter. After `ms` the notebook lies flat again.
 */
function startMoving(ms: number): void {
  clearTimeout(restTimer);
  if (prefersCalm()) return;
  world.busy = true;
  sheet.classList.add('moving');
  restTimer = window.setTimeout(stopMoving, ms);
}

function stopMoving(): void {
  clearTimeout(restTimer);
  world.busy = false;
  sheet.classList.remove('moving');
}

export const isNotebookOpen = (): boolean => sheet.classList.contains('open');

/* ---- opening and closing ---- */

cover.innerHTML = `
  <div class="face front">
    <span class="plate">Lakwatsa<br>Diary</span>
    <img src="${FLOWERS.white}" alt="">
    <span class="script">My trips, my stories</span>
  </div>
  <div class="face back"></div>`;

for (const [name, src] of Object.entries(FLOWERS)) {
  get('corners').insertAdjacentHTML('beforeend', `<img class="${name}" src="${src}" alt="">`);
}

function hideCover(): void {
  cover.getAnimations().forEach((animation) => animation.cancel());
  cover.hidden = true;
}

/** The notebook arrives closed, then its cover folds around to the back */
function foldCover(): void {
  hideCover();
  // During the opening the map is the one unfolding, so the notebook just slides in after it
  if (prefersCalm() || document.body.classList.contains('opening')) return;
  startMoving(COVER_DELAY + COVER_MS);
  cover.hidden = false;
  const fold = cover.animate([{ transform: turned(0) }, { transform: turned(BEHIND) }], {
    duration: COVER_MS,
    delay: COVER_DELAY,
    fill: 'both',
    easing: TURN_EASING,
  });
  fold.onfinish = hideCover;
}

/** Whether the notebook is, or is becoming, full height */
let tall = false;
let sizeSlide: Animation | null = null;

/** Slides between half and full height on a phone, without laying the page out on every frame */
function changeSize(size: NotebookSize): void {
  const wasTall = tall;
  tall = size === 'full';
  if (wasTall === tall) return;
  sizeSlide?.cancel();
  sheet.classList.toggle('full', wasTall);
  const before = sheet.offsetHeight;
  sheet.classList.toggle('full', tall);
  if (isWide() || prefersCalm()) return;

  // The taller size is used during the slide, so the notebook never leaves a gap below it
  const lower = `translateY(${Math.abs(sheet.offsetHeight - before)}px)`;
  sheet.classList.add('full');
  sizeSlide = sheet.animate([{ transform: lower }, { transform: 'none' }], {
    duration: SLIDE_MS,
    easing: 'ease-in-out',
    direction: tall ? 'normal' : 'reverse',
  });
  sizeSlide.onfinish = () => sheet.classList.toggle('full', tall);
}

export function openNotebook(size: NotebookSize): void {
  const wasOpen = isNotebookOpen();
  if (wasOpen) changeSize(size);
  else {
    startMoving(SLIDE_MS);
    tall = size === 'full';
    sheet.classList.toggle('full', tall);
  }
  sheet.classList.add('open');
  sheet.inert = false;
  document.body.classList.add('reading');
  world.covered = true;
  if (!wasOpen) foldCover();
}

export function closeNotebook(): void {
  hideCover();
  if (isNotebookOpen()) startMoving(SLIDE_MS);
  sheet.classList.remove('open');
  sheet.inert = true;
  document.body.classList.remove('reading');
  world.covered = false;
}

/* ---- turning pages ---- */

/** A loose sheet of paper on top of the notebook, with writing on the front and a blank back */
function createLeaf(content: Node[], scrollTop: number): HTMLElement {
  const leaf = document.createElement('div');
  leaf.className = 'leaf';
  leaf.inert = true;
  leaf.setAttribute('aria-hidden', 'true');
  leaf.innerHTML = `
    <div class="face paper"><div class="page"></div><div class="shade"></div></div>
    <div class="face back"></div>`;

  const writing = leaf.querySelector<HTMLElement>('.page');
  writing?.append(...content);
  leaf.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
  book.append(leaf);
  if (writing) writing.scrollTop = scrollTop;
  return leaf;
}

/** Lifts what is on the page onto its own sheet, so a new page can be written below it */
export const liftPage = (scrollTop: number): HTMLElement =>
  createLeaf([...page.childNodes], scrollTop);

/** Stops any page that is still turning */
export function clearTurningPages(): void {
  book.querySelectorAll('.leaf').forEach((leaf) => leaf.remove());
  cast.getAnimations().forEach((animation) => animation.cancel());
}

/**
 * Turns the old page over the rings to show the new one. Going back brings the earlier page around
 * from behind instead.
 */
export async function turnPage(oldPage: HTMLElement, backward: boolean): Promise<void> {
  startMoving(PAGE_MS + 600);
  let moving = oldPage;
  if (backward) {
    // The new page is already written underneath, so a copy of it does the turning
    const copies = [...page.childNodes].map((node) => node.cloneNode(true));
    moving = createLeaf(copies, page.scrollTop);
    moving.style.transform = turned(BEHIND);
  }
  const pictures = [...book.querySelectorAll<HTMLImageElement>('.page img')].slice(0, 14);
  await settle(Promise.allSettled(pictures.map((image) => image.decode())), 180);
  await nextPaint();
  if (!oldPage.isConnected) return;

  const timing: KeyframeAnimationOptions = {
    duration: PAGE_MS,
    fill: 'both',
    easing: TURN_EASING,
    direction: backward ? 'reverse' : 'normal',
  };
  const turn = moving.animate([{ transform: turned(0) }, { transform: turned(BEHIND) }], timing);
  const darken = [{ opacity: 0 }, { opacity: 0.55, offset: 0.26 }, { opacity: 0.55 }];
  moving.querySelector('.shade')?.animate(darken, timing);
  cast.animate([{ opacity: 0.6 }, { opacity: 0, offset: 0.5 }, { opacity: 0 }], {
    ...timing,
    fill: 'none',
  });
  turn.onfinish = () => {
    oldPage.remove();
    moving.remove();
    stopMoving();
  };
}

/* ---- handling it ---- */

/** Lets people pull the notebook down by its rings to close it on a phone */
export function closeOnPull(close: () => void): void {
  const grip = get('grip');
  let startY: number | null = null;
  let pulled = 0;

  grip.addEventListener('pointerdown', (event) => {
    if (isWide()) return;
    startY = event.clientY;
    pulled = 0;
    grip.setPointerCapture(event.pointerId);
    startMoving(60_000);
    sheet.style.transition = 'none';
    book.style.transition = 'none';
  });
  grip.addEventListener('pointermove', (event) => {
    if (startY === null) return;
    pulled = Math.max(0, event.clientY - startY);
    sheet.style.transform = `translateY(${pulled}px)`;
    book.style.transform = `rotateX(${Math.min(48, pulled / 5)}deg)`;
  });
  const letGo = () => {
    if (startY === null) return;
    startY = null;
    sheet.style.transition = '';
    sheet.style.transform = '';
    book.style.transition = '';
    book.style.transform = '';
    startMoving(SLIDE_MS);
    if (pulled > 70) close();
  };
  grip.addEventListener('pointerup', letGo);
  grip.addEventListener('pointercancel', letGo);
}
