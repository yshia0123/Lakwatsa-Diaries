/** Finds an element by id that may not be on the page right now */
export const find = <T extends HTMLElement = HTMLElement>(id: string): T | null =>
  document.getElementById(id) as T | null;

/** Finds an element by id that must exist */
export function get<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = find<T>(id);
  if (!element) throw new Error(`Missing element #${id}`);
  return element;
}

/** Makes text people typed safe to put inside HTML */
export const escapeHtml = (text: unknown): string =>
  String(text ?? '').replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/** True when the person's device asks for less movement */
export const prefersCalm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Laptop layout, where the notebook opens beside the map */
export const isWide = (): boolean => innerWidth >= 900;

export const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

/** Resolves after the browser has painted once */
export const nextPaint = (): Promise<void> =>
  new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

/** Waits for something, but never longer than `ms`, and never fails */
export async function settle(promise: Promise<unknown>, ms: number): Promise<void> {
  await Promise.race([promise, wait(ms)]).catch(() => undefined);
}

export const formatDate = (date: string): string =>
  date
    ? new Date(`${date}T12:00`).toLocaleDateString('en-PH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';
