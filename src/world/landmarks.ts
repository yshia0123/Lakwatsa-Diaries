import type { LandmarkArt } from '../art/landmarks';
import { stickerHtml } from '../art/paint';
import { PROVINCE_OUTLINES, fromLonLat, fromProvince } from '../data/map-data';
import { HOME_LANDMARKS, ISLANDS, PROVINCES, PROVINCE_IDS, TOWNS } from '../data/places';
import type { IslandIndex, Point, ProvinceId } from '../types';
import { clamp, get } from '../utils/dom';
import { AREA_BOUNDS } from './outlines';
import { isWideMap, townsFrom, world } from './state';

/* The stickers and signs on top of the map. Each one is a real link or button. */

interface Base {
  element: HTMLElement;
  /** Its real place on the map */
  at: Point;
  /** How far it was nudged so neighbours don't overlap */
  offset: Point;
  visible: boolean | null;
  /** Current sticker size in pixels */
  size: number;
}

export type Landmark = Base &
  (
    | { kind: 'home'; art: LandmarkArt }
    | { kind: 'island' }
    | { kind: 'start' }
    | { kind: 'province'; id: ProvinceId; signOnLeft: boolean }
    | { kind: 'town'; id: string; province: ProvinceId }
    | { kind: 'sea'; mapSize: number }
    | { kind: 'title' }
  );

export type LandmarkOf<K extends Landmark['kind']> = Extract<Landmark, { kind: K }>;

interface Look {
  sign?: string;
  art?: LandmarkArt;
  /** Opens this address when tapped */
  href?: string;
  /** What a screen reader says, when the sign is not enough */
  label?: string;
  tilt?: number;
}

const TILTS = [-3, 2.5, -1.5, 3, -2.5, 1.5];
const tilt = (index: number): number => TILTS[index % TILTS.length];

function createElement(kind: Landmark['kind'], look: Look): HTMLElement {
  const isButton = kind === 'home';
  const element = document.createElement(look.href ? 'a' : isButton ? 'button' : 'div');
  if (element instanceof HTMLAnchorElement) element.href = `#${look.href}`;
  if (element instanceof HTMLButtonElement) element.type = 'button';
  if (!look.href && !isButton) element.setAttribute('aria-hidden', 'true');
  if (look.label) element.setAttribute('aria-label', look.label);
  element.className = `pin ${kind}`;
  element.draggable = false;

  const sign = look.sign
    ? `<span class="plate" style="--r:${look.tilt ?? 0}deg"><i></i><span>${look.sign}</span><i></i></span>`
    : '';
  const art = look.art ? `<span class="art">${stickerHtml(look.art)}</span>` : '';
  element.innerHTML = sign + art;
  get('pins').append(element);
  return element;
}

const base = (kind: Landmark['kind'], at: Point, look: Look): Base => ({
  element: createElement(kind, look),
  at,
  offset: [0, 0],
  visible: null,
  size: 0,
});

/* longitude, latitude, drawing, size on the map */
const SEA_LIFE: [number, number, LandmarkArt, number][] = [
  [118.2, 18.7, 'bangka', 62],
  [125.6, 16.9, 'butanding', 56],
  [119.7, 8.9, 'bangka', 52],
  [126.3, 14.2, 'bangka', 50],
  [123.2, 7.75, 'butanding', 40],
  [122.75, 18.75, 'bangka', 22],
  [121.0, 19.7, 'butanding', 20],
];

/* Where each province's sticker sits inside its area, from 0 to 1 */
const PROVINCE_SPOT: Record<ProvinceId, Point> = {
  batanes: [0.5, 0.55],
  cagayan: [0.6, 0.68],
  isabela: [0.5, 0.45],
  'nueva-vizcaya': [0.45, 0.5],
  quirino: [0.5, 0.45],
};

function provincePoint(id: ProvinceId): Point {
  const [left, top, right, bottom] = AREA_BOUNDS[id];
  const [x, y] = PROVINCE_SPOT[id];
  return [left + (right - left) * x, top + (bottom - top) * y];
}

export const landmarks: Landmark[] = [];

export const landmarksOf = <K extends Landmark['kind']>(kind: K): LandmarkOf<K>[] =>
  landmarks.filter((landmark): landmark is LandmarkOf<K> => landmark.kind === kind);

export const townLandmarks = (province: ProvinceId): LandmarkOf<'town'>[] =>
  landmarksOf('town').filter((town) => town.province === province);

export function createLandmarks(): void {
  for (const [longitude, latitude, art, mapSize] of SEA_LIFE) {
    landmarks.push({
      kind: 'sea',
      mapSize,
      ...base('sea', fromLonLat(longitude, latitude), { art }),
    });
  }
  HOME_LANDMARKS.forEach(({ name, place, longitude, latitude, art, island }, index) => {
    const look = { sign: name, art, label: `${name}, ${place}`, tilt: tilt(index) };
    landmarks.push({
      kind: 'home',
      art,
      ...base('home', fromLonLat(longitude, latitude, island), look),
    });
  });
  ISLANDS.forEach(({ id, name, longitude, latitude }, index) => {
    const at = fromLonLat(longitude, latitude, index as IslandIndex);
    landmarks.push({
      kind: 'island',
      ...base('island', at, { sign: name, href: id, tilt: tilt(index * 2) }),
    });
  });
  landmarks.push({
    kind: 'start',
    ...base('start', fromLonLat(121.85, 17.65), {
      sign: 'Region 2',
      art: 'cave',
      href: 'cagayan-valley',
      label: 'Region 2, Cagayan Valley. Start here',
    }),
  });
  PROVINCE_IDS.forEach((id, index) => {
    const { name, art } = PROVINCES[id];
    const signOnLeft = id === 'nueva-vizcaya';
    const look = { sign: name, art, href: id, tilt: tilt(index) };
    const landmark = base('province', provincePoint(id), look);
    landmark.element.classList.add(signOnLeft ? 'west' : 'east');
    landmarks.push({ kind: 'province', id, signOnLeft, ...landmark });
  });
  TOWNS.forEach(({ id, province, name, mapName = name, art }, index) => {
    const outline = PROVINCE_OUTLINES[province].towns.find((town) => town.name === mapName);
    if (!outline) throw new Error(`"${mapName}" is not a town in the ${province} map data`);
    const look = { sign: name, art, href: id, tilt: tilt(index) };
    landmarks.push({
      kind: 'town',
      id,
      province,
      ...base('town', fromProvince(province, outline.center), look),
    });
  });
  landmarks.push({ kind: 'title', ...base('title', [95, 205], { sign: 'Lakwatsa<br>Diary' }) });
}

/** Where a landmark is shown, with its nudge */
export const shownAt = ({ at, offset }: Base): Point => [at[0] + offset[0], at[1] + offset[1]];

/** Sticker sizes in pixels, at the zoom where each kind fits the screen */
export function stickerSize(kind: Landmark['kind']): number {
  const home = clamp(152 * world.countryZoom, 42, 80);
  const wide = isWideMap();
  switch (kind) {
    case 'home':
      return home;
    case 'start':
      return home * 1.05;
    case 'province':
      return wide ? 88 : 54;
    case 'town':
      return wide ? 112 : 70;
    default:
      return 0;
  }
}

function fitZoom(landmark: Landmark): number {
  if (landmark.kind === 'town') return world.provinceZoom[landmark.province];
  return landmark.kind === 'province' ? world.regionZoom : world.countryZoom;
}

/**
 * Only one province shows its towns at a time: the one that was opened, or else the one under the
 * middle of the screen.
 */
export function provinceInView(): ProvinceId | null {
  const { x, y, zoom } = world.camera;
  if (world.activeProvince && zoom >= townsFrom(world.activeProvince)) return world.activeProvince;

  let nearest: ProvinceId | null = null;
  let shortest = Infinity;
  for (const id of PROVINCE_IDS) {
    if (zoom < townsFrom(id)) continue;
    const [left, top, right, bottom] = AREA_BOUNDS[id];
    const outside = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    const toCenter = Math.hypot((left + right) / 2 - x, (top + bottom) / 2 - y);
    const distance = outside * 1000 + toCenter;
    if (distance < shortest) {
      shortest = distance;
      nearest = id;
    }
  }
  return nearest;
}

function shouldShow(landmark: Landmark, openProvince: ProvinceId | null, towns: Point[]): boolean {
  const { zoom } = world.camera;
  const { countryZoom, regionZoom } = world;
  const regionOpen = zoom >= regionZoom * 0.7;
  switch (landmark.kind) {
    case 'home':
      // These three would sit on top of Region 2
      return !(regionOpen && ['basco', 'vigan', 'terraces'].includes(landmark.art));
    case 'title':
      return zoom < countryZoom * 2.2;
    case 'island':
      return zoom < countryZoom * 2.1;
    case 'start':
      return !regionOpen;
    case 'town':
      return landmark.province === openProvince;
    case 'province': {
      if (!regionOpen || landmark.id === openProvince) return false;
      // Hide neighbouring provinces that would cover a town
      const [x, y] = shownAt(landmark);
      const [clearX, clearY] = isWideMap() ? [125, 135] : [92, 100];
      return !towns.some(
        (town) => Math.abs(town[0] - x) * zoom < clearX && Math.abs(town[1] - y) * zoom < clearY,
      );
    }
    case 'sea':
      return true;
  }
}

/** Resizing is slow, so while the camera moves only noticeable changes are applied */
function resize(landmark: Landmark, size: number, exact: boolean): void {
  const change = Math.abs(landmark.size - size);
  if (!exact && landmark.size && change <= landmark.size * 0.06) return;
  landmark.size = size;
  landmark.element.style.setProperty('--s', `${size.toFixed(1)}px`);
}

/** Moves every landmark to match the camera */
export function placeLandmarks(exact = false): void {
  const { camera, width, height, countryZoom } = world;
  const { zoom } = camera;
  const openProvince = provinceInView();
  const towns = openProvince ? townLandmarks(openProvince).map(shownAt) : [];
  const edge = 160;

  for (const landmark of landmarks) {
    const { element, kind } = landmark;
    const [mapX, mapY] = shownAt(landmark);
    const x = (mapX - camera.x) * zoom + width / 2;
    const y = (mapY - camera.y) * zoom + height / 2;
    const onScreen = x > -edge && x < width + edge && y > -edge && y < height + edge;
    const visible = onScreen && shouldShow(landmark, openProvince, towns);

    if (visible !== landmark.visible) {
      landmark.visible = visible;
      element.classList.toggle('show', visible);
      element.inert = !visible;
    }
    if (!visible) continue;

    if (kind === 'sea') {
      resize(landmark, clamp(landmark.mapSize * zoom, 14, 150), exact);
    } else if (kind === 'title') {
      const scale = clamp((zoom / countryZoom) * (isWideMap() ? 0.75 : 0.48), 0.4, 1.9);
      element.style.setProperty('--k', scale.toFixed(3));
    } else if (kind !== 'island') {
      const growth = clamp(
        (zoom / fitZoom(landmark)) ** 0.62,
        0.8,
        kind === 'province' ? 1.25 : 2.3,
      );
      resize(landmark, stickerSize(kind) * growth, exact);
      if (kind === 'home') element.classList.toggle('named', zoom > countryZoom * 1.75);
    }
    element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
  }
  get('flowers').classList.toggle('away', zoom > countryZoom * 1.12);
}
