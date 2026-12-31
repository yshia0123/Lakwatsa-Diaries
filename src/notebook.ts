import { get, isWide, nextPaint, settle } from './utils/dom';
import { world } from './world/state';

/* The notebook that slides over the map, and the turning of its pages. */

export type NotebookSize = 'half' | 'full';

const sheet = get('sheet');
const page = get('page');

export const isNotebookOpen = (): boolean => sheet.classList.contains('open');

export function openNotebook(size: NotebookSize): void {
  sheet.classList.add('open');
  sheet.classList.toggle('full', size === 'full');
  sheet.inert = false;
  document.body.classList.add('reading');
  world.covered = size === 'full' && !isWide();
}

export function closeNotebook(): void {
  sheet.classList.remove('open', 'full');
  sheet.inert = true;
  document.body.classList.remove('reading');
  world.covered = false;
}

const TURN: KeyframeAnimationOptions = { duration: 620, fill: 'both' };
const turned = (degrees: number) => `perspective(2400px) rotateY(${degrees}deg)`;

/** Lifts what is on the page onto its own sheet of solid paper, so a new page can be written */
export function liftPage(scrollTop: number): HTMLElement {
  const leaf = document.createElement('div');
  leaf.className = 'leaf';
  leaf.inert = true;
  leaf.setAttribute('aria-hidden', 'true');

  const old = document.createElement('div');
  old.className = 'page';
  old.append(...page.childNodes);
  old.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));

  const shade = document.createElement('div');
  shade.className = 'shade';
  leaf.append(old, shade);
  sheet.append(leaf);
  old.scrollTop = scrollTop;
  return leaf;
}

/** Stops any page that is still turning */
export function clearTurningPages(): void {
  sheet.querySelectorAll('.leaf').forEach((leaf) => leaf.remove());
  page.getAnimations().forEach((animation) => animation.cancel());
}

/**
 * Turns the old page on its left edge until it is seen from the side. Going back swings the earlier
 * page in from the left instead.
 */
export async function turnPage(leaf: HTMLElement, backward: boolean): Promise<void> {
  if (backward) {
    // Almost edge-on rather than fully, so the browser has it painted before it swings in
    leaf.classList.add('under');
    page.style.zIndex = '2';
    page.style.transform = turned(-86);
  }
  const pictures = [...page.querySelectorAll('img')].slice(0, 6);
  await settle(Promise.allSettled(pictures.map((image) => image.decode())), 150);
  if (backward) await nextPaint();

  page.style.transform = '';
  if (!leaf.isConnected) {
    page.style.zIndex = '';
    return;
  }

  const finish = () => {
    leaf.remove();
    page.style.zIndex = '';
  };
  const move = backward
    ? page.animate([{ transform: turned(-86) }, { transform: turned(0) }], {
        ...TURN,
        fill: 'backwards',
        easing: 'cubic-bezier(.42,.1,.4,1)',
      })
    : leaf.animate([{ transform: turned(0) }, { transform: turned(-90) }], {
        ...TURN,
        easing: 'cubic-bezier(.55,.02,.8,.55)',
      });
  leaf.querySelector('.shade')?.animate([{ opacity: 0 }, { opacity: backward ? 0.3 : 0.55 }], TURN);
  move.onfinish = finish;
  move.oncancel = finish;
}

/** Lets people pull the notebook down to close it on a phone */
export function closeOnPull(close: () => void): void {
  const grip = get('grip');
  let startY: number | null = null;
  let pulled = 0;

  grip.addEventListener('pointerdown', (event) => {
    if (isWide() || (event.target instanceof Element && event.target.closest('button'))) return;
    startY = event.clientY;
    pulled = 0;
    grip.setPointerCapture(event.pointerId);
    sheet.style.transition = 'none';
  });
  grip.addEventListener('pointermove', (event) => {
    if (startY === null) return;
    pulled = Math.max(0, event.clientY - startY);
    sheet.style.transform = `translateY(${pulled}px)`;
  });
  const letGo = () => {
    if (startY === null) return;
    startY = null;
    sheet.style.transition = '';
    sheet.style.transform = '';
    if (pulled > 70) close();
  };
  grip.addEventListener('pointerup', letGo);
  grip.addEventListener('pointercancel', letGo);
}
