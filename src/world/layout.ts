import { PROVINCE_IDS } from '../data/places';
import type { Bounds, Point, ProvinceId } from '../types';
import { AREA_BOUNDS, COUNTRY_BOUNDS } from './outlines';
import {
  landmarksOf,
  shownAt,
  stickerSize,
  townLandmarks,
  type Landmark,
  type LandmarkOf,
} from './landmarks';
import { isWideMap, world } from './state';

/* Works out how far to zoom for each view, and spreads crowded towns apart. */

export interface Trail {
  /** Which view it belongs to */
  view: 'home' | ProvinceId;
  /** The zoom it was laid out for */
  zoom: number;
  stones: [x: number, y: number, angle: number][];
}

/** The area of each view, signs included */
export const VIEW_BOUNDS: Partial<Record<ProvinceId | 'cagayan-valley', Bounds>> = {};
export let trails: Trail[] = [];

interface Margins {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function zoomToFit([left, top, right, bottom]: Bounds, margin: Margins): number {
  return Math.min(
    (world.width - margin.left - margin.right) / (right - left),
    (world.height - margin.top - margin.bottom) / (bottom - top),
  );
}

const signOf = (landmark: Landmark): HTMLElement | null =>
  landmark.element.querySelector<HTMLElement>('.plate');

interface Box {
  town: LandmarkOf<'town'>;
  width: number;
  height: number;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
}

/** Pushes two overlapping boxes apart, along the side where they overlap least */
function pushApart(a: Box, b: Box): void {
  const dx = b.x - a.x || 0.1;
  const dy = b.y - a.y || 0.1;
  const overlapX = (a.width + b.width) / 2 + 4 - Math.abs(dx);
  const overlapY = (a.height + b.height) / 2 + 3 - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return;
  if (overlapX < overlapY) {
    const push = (overlapX * Math.sign(dx)) / 2;
    a.x -= push;
    b.x += push;
  } else {
    const push = (overlapY * Math.sign(dy)) / 2;
    a.y -= push;
    b.y += push;
  }
}

/**
 * Spreads towns so no sign covers another at this zoom, while pulling each one toward its real
 * place. Returns the area they take up, signs included.
 */
function spreadTowns(towns: LandmarkOf<'town'>[], zoom: number, area: Bounds): Bounds {
  const size = stickerSize('town');
  const boxes = towns.map((town): Box => {
    const sign = signOf(town);
    const height = (sign?.offsetHeight ?? 0) - 12 + size * 0.94;
    const homeX = town.at[0] * zoom;
    const homeY = town.at[1] * zoom - height * 0.32;
    const width = Math.max(sign?.offsetWidth ?? 0, size * 0.92);
    return { town, width, height, x: homeX, y: homeY, homeX, homeY };
  });

  // Begin pulled apart, so neighbours keep their real left/right and north/south order
  const middleX = boxes.reduce((sum, box) => sum + box.x, 0) / boxes.length;
  const middleY = boxes.reduce((sum, box) => sum + box.y, 0) / boxes.length;
  for (const box of boxes) {
    box.x = middleX + (box.x - middleX) * 3;
    box.y = middleY + (box.y - middleY) * 3;
  }

  const center = ((area[0] + area[2]) / 2) * zoom;
  const half = world.width / 2 - 7;
  for (let step = 0; step < 420; step++) {
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => pushApart(a, b)));
    for (const box of boxes) {
      if (step < 340) {
        box.x += (box.homeX - box.x) * 0.03;
        box.y += (box.homeY - box.y) * 0.03;
      }
      if (!isWideMap()) {
        const right = Math.min(center + half - box.width / 2, box.x);
        box.x = Math.max(center - half + box.width / 2, right);
      }
    }
  }

  for (const { town, x, y } of boxes) {
    town.offset = [x / zoom - town.at[0], y / zoom - town.at[1]];
  }
  return [
    Math.min(...boxes.map((box) => box.x - box.width / 2)) / zoom,
    Math.min(...boxes.map((box) => box.y - box.height / 2)) / zoom,
    Math.max(...boxes.map((box) => box.x + box.width / 2)) / zoom,
    Math.max(...boxes.map((box) => box.y + box.height / 2)) / zoom,
  ];
}

/** Starts from the zoom that fits the province and goes closer while towns end up too far off */
function arrangeProvince(id: ProvinceId, clear: Margins): void {
  const towns = townLandmarks(id);
  const area = AREA_BOUNDS[id];
  let zoom = zoomToFit(area, { left: 50, top: 120, right: 50, bottom: 150 });
  const closest = zoom * 1.24;

  let bounds: Bounds;
  for (;;) {
    bounds = spreadTowns(towns, zoom, area);
    const furthest = Math.max(...towns.map(({ offset }) => Math.hypot(...offset) * zoom));
    if (furthest < 84 || zoom * 1.08 > closest) break;
    zoom *= 1.08;
  }
  const shrink = zoomToFit(bounds, clear) / zoom;
  if (shrink < 1 && shrink > 0.84) {
    zoom *= shrink;
    bounds = spreadTowns(towns, zoom, area);
  }
  world.provinceZoom[id] = zoom;
  VIEW_BOUNDS[id] = bounds;
}

/** Each province sticker stays on its province, and its sign hangs to one side */
function arrangeRegion(clear: Margins): void {
  const area = AREA_BOUNDS['cagayan-valley'];
  const zoom = zoomToFit(area, {
    left: 30,
    right: 30,
    top: clear.top + 14,
    bottom: clear.bottom + 14,
  });
  world.regionZoom = zoom;

  let extraLeft = 0;
  let extraRight = 0;
  const half = stickerSize('province') / 2;
  for (const province of landmarksOf('province')) {
    const sign = (signOf(province)?.offsetWidth ?? 0) - 8;
    const { signOnLeft, at } = province;
    province.offset = [(signOnLeft ? -sign : sign) / 2 / zoom, 0];
    extraLeft = Math.max(extraLeft, area[0] - at[0] + (half + (signOnLeft ? sign : 0)) / zoom);
    extraRight = Math.max(extraRight, at[0] - area[2] + (half + (signOnLeft ? 0 : sign)) / zoom);
  }
  VIEW_BOUNDS['cagayan-valley'] = [area[0] - extraLeft, area[1], area[2] + extraRight, area[3]];
}

/** Lays evenly spaced stones along a smooth curve through the points */
function layStones(points: Point[], gap: number): Trail['stones'] {
  const stones: Trail['stones'] = [];
  let walked = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = points[i];
    const p2 = points[i + 1];
    const p0 = points[i - 1] ?? p1;
    const p3 = points[i + 2] ?? p2;
    const curve = (axis: 0 | 1, t: number): number =>
      0.5 *
      (2 * p1[axis] +
        (p2[axis] - p0[axis]) * t +
        (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t * t +
        (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t * t * t);

    let previous = p1;
    for (let step = 1; step <= 40; step++) {
      const point: Point = [curve(0, step / 40), curve(1, step / 40)];
      const dx = point[0] - previous[0];
      const dy = point[1] - previous[1];
      walked += Math.hypot(dx, dy);
      if (walked >= gap) {
        walked = 0;
        stones.push([...point, Math.atan2(dy, dx)]);
      }
      previous = point;
    }
  }
  return stones;
}

/* The order the stone path visits the home landmarks, by their position in the list */
const HOME_TRAIL = [0, 2, 1, 4, 5, 6, 7, 8, 12, 10, 9, 3];

export function arrange(): void {
  const wide = isWideMap();
  world.countryZoom = zoomToFit(COUNTRY_BOUNDS, {
    left: 2,
    right: 2,
    top: wide ? 30 : 66,
    bottom: wide ? 100 : 88,
  });
  // On the whole map every landmark stays exactly on its real spot.
  // Only the start sign hangs beside its landmark, over the sea.
  for (const start of landmarksOf('start')) {
    start.offset = [((signOf(start)?.offsetWidth ?? 0) - 8) / 2 / world.countryZoom, 0];
  }

  const clear = { left: 8, right: 8, top: wide ? 90 : 66, bottom: wide ? 160 : 146 };
  arrangeRegion(clear);
  for (const id of PROVINCE_IDS) arrangeProvince(id, clear);

  const foot = (landmark: Landmark, zoom: number): Point => {
    const [x, y] = shownAt(landmark);
    return [x, y + (stickerSize(landmark.kind) * 0.42) / zoom];
  };
  const homes = landmarksOf('home');
  const country = world.countryZoom;
  trails = [
    {
      view: 'home',
      zoom: country,
      stones: layStones(
        HOME_TRAIL.flatMap((i) => (homes[i] ? [foot(homes[i], country)] : [])),
        13 / country,
      ),
    },
    ...PROVINCE_IDS.map((id): Trail => {
      const zoom = world.provinceZoom[id];
      const feet = townLandmarks(id).map((town) => foot(town, zoom));
      return { view: id, zoom, stones: layStones(feet, 14 / zoom) };
    }),
  ];
}
