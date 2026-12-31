import {
  ISLAND_GAP,
  PROVINCE_OUTLINES,
  REGIONS,
  fromProvince,
  isCagayanValley,
  provinceMatrix,
} from '../data/map-data';
import { ISLANDS, PROVINCE_IDS, townsIn } from '../data/places';
import type { Bounds, IslandId, ProvinceId } from '../types';

/* Turns the outlines into shapes that can be painted, and works out how big each area is. */

export interface RegionShape {
  shape: Path2D;
  bounds: Bounds;
  /** Position in the region list, used to vary the greens a little */
  index: number;
}

export interface ProvinceShape {
  id: ProvinceId;
  /** Every town */
  whole: Path2D;
  /** Only the towns that have a diary page */
  withPages: Path2D;
  bounds: Bounds;
}

function outlineBounds(outline: string): Bounds {
  let x = 0;
  let y = 0;
  const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [, command, dx, dy] of outline.matchAll(/([Ml])(-?\d+) (-?\d+)/g)) {
    x = command === 'M' ? Number(dx) : x + Number(dx);
    y = command === 'M' ? Number(dy) : y + Number(dy);
    bounds[0] = Math.min(bounds[0], x);
    bounds[1] = Math.min(bounds[1], y);
    bounds[2] = Math.max(bounds[2], x);
    bounds[3] = Math.max(bounds[3], y);
  }
  return bounds;
}

const join = (list: Bounds[]): Bounds => [
  Math.min(...list.map((b) => b[0])),
  Math.min(...list.map((b) => b[1])),
  Math.max(...list.map((b) => b[2])),
  Math.max(...list.map((b) => b[3])),
];

const moveDown = ([left, top, right, bottom]: Bounds, by: number): Bounds => [
  left,
  top + by,
  right,
  bottom + by,
];

export const PROVINCE_SHAPES: ProvinceShape[] = PROVINCE_IDS.map((id) => {
  const { width, height, towns } = PROVINCE_OUTLINES[id];
  const matrix = provinceMatrix(id);
  const pages = new Set(townsIn(id).map((town) => town.mapName ?? town.name));
  const whole = new Path2D();
  const withPages = new Path2D();
  for (const town of towns) {
    const shape = new Path2D(town.outline);
    whole.addPath(shape, matrix);
    if (pages.has(town.name)) withPages.addPath(shape, matrix);
  }
  const bounds: Bounds = [...fromProvince(id, [0, 0]), ...fromProvince(id, [width, height])];
  return { id, whole, withPages, bounds };
});

/** Region 2 as one simple shape. It fills hairline gaps between the detailed provinces. */
export const CAGAYAN_VALLEY_SHAPE = new Path2D(REGIONS.find(isCagayanValley)?.outline);

export const ISLAND_SHAPES = ISLANDS.map((island, islandIndex) => ({
  color: island.color,
  offsetY: ISLAND_GAP[islandIndex as 0 | 1 | 2],
  regions: REGIONS.flatMap((region, index): RegionShape[] =>
    region.island === islandIndex && !isCagayanValley(region)
      ? [{ shape: new Path2D(region.outline), bounds: outlineBounds(region.outline), index }]
      : [],
  ),
}));

const provinceBounds = Object.fromEntries(
  PROVINCE_SHAPES.map((province) => [province.id, province.bounds]),
) as Record<ProvinceId, Bounds>;

const islandBounds = (index: number): Bounds =>
  moveDown(
    join(ISLAND_SHAPES[index].regions.map((region) => region.bounds)),
    ISLAND_SHAPES[index].offsetY,
  );

export const COUNTRY_BOUNDS: Bounds = [40, 30, 975, 1750];

export type AreaId = IslandId | ProvinceId | 'cagayan-valley';

export const AREA_BOUNDS: Record<AreaId, Bounds> = {
  luzon: join([islandBounds(0), provinceBounds.batanes, [0, 60, 900, 900]]),
  visayas: islandBounds(1),
  mindanao: islandBounds(2),
  'cagayan-valley': join(Object.values(provinceBounds)),
  ...provinceBounds,
};

export const isAreaId = (id: string): id is AreaId => Object.hasOwn(AREA_BOUNDS, id);
