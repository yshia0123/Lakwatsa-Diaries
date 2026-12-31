import type { IslandIndex, Point, ProvinceId } from '../types';
import outlines from './map-outlines.json';

/* Outlines from github.com/faeldon/philippines-json-maps (MIT), simplified. */

interface RegionOutline {
  name: string;
  outline: string;
}

export interface TownOutline {
  name: string;
  outline: string;
  center: Point;
}

interface ProvinceOutline {
  width: number;
  height: number;
  /** Outline units per degree, and the longitude and latitude of the top left corner */
  scaleX: number;
  scaleY: number;
  west: number;
  north: number;
  towns: TownOutline[];
}

interface MapOutlines {
  regions: RegionOutline[];
  provinces: Record<ProvinceId, ProvinceOutline>;
}

const map = outlines as unknown as MapOutlines;

/* The world map uses 100 units per degree of latitude, starting from this corner. */
const WEST = 116.7;
const NORTH = 21.25;
const UNITS_X = 97.63;
const UNITS_Y = 100;

/** How far each island group is pushed down, so the three pieces of the map stay apart */
export const ISLAND_GAP: Record<IslandIndex, number> = { 0: 0, 1: 42, 2: 90 };

function islandOf(region: string): IslandIndex {
  const name = region + ' ';
  if (/ (I|II|III|IV-A|V) |NCR|National Capital|Cordillera|CAR|MIMAROPA/.test(name)) return 0;
  if (/ (VI|VII|VIII) |Negros|NIR|XVIII/.test(name)) return 1;
  return 2;
}

export const REGIONS = map.regions.map((region) => ({ ...region, island: islandOf(region.name) }));
export const PROVINCE_OUTLINES = map.provinces;
export const isCagayanValley = (region: RegionOutline): boolean => /Region II /.test(region.name);

export const fromLonLat = (longitude: number, latitude: number, island: IslandIndex = 0): Point => [
  (longitude - WEST) * UNITS_X,
  (NORTH - latitude) * UNITS_Y + ISLAND_GAP[island],
];

/** Places a point from a province's own outline onto the world map */
export function fromProvince(id: ProvinceId, [x, y]: Point): Point {
  const { scaleX, scaleY, west, north } = map.provinces[id];
  return [(x / scaleX + west - WEST) * UNITS_X, (NORTH - north) * UNITS_Y + (y * UNITS_Y) / scaleY];
}

/** The same placement as a matrix, for whole outlines */
export function provinceMatrix(id: ProvinceId): DOMMatrix {
  const { scaleX, scaleY } = map.provinces[id];
  const [left, top] = fromProvince(id, [0, 0]);
  return new DOMMatrix([UNITS_X / scaleX, 0, 0, UNITS_Y / scaleY, left, top]);
}
