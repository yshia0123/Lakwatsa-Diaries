import type { ProvinceId } from '../types';

/* What the map is showing right now. Shared by the files in this folder. */

export interface Camera {
  /** The map point in the middle of the screen */
  x: number;
  y: number;
  /** Screen pixels per map unit */
  zoom: number;
}

export interface Flight {
  from: Camera;
  to: Camera;
  startedAt: number;
  duration: number;
}

export const world = {
  width: 0,
  height: 0,
  camera: { x: 500, y: 900, zoom: 0.4 } as Camera,
  flight: null as Flight | null,
  /** Leftover speed after a flick, in pixels per frame */
  drift: null as { x: number; y: number } | null,
  /** The landmarks need to be moved on the next frame */
  dirty: true,
  /** The notebook is moving, so the map waits */
  busy: false,
  /** Someone is reading the notebook, so the waves can rest */
  covered: false,
  /** The province the person opened. Null while they explore freely. */
  activeProvince: null as ProvinceId | null,
  /** The zoom at which each view fits the screen */
  countryZoom: 0.4,
  regionZoom: 1.2,
  provinceZoom: {} as Record<ProvinceId, number>,
};

export const isWideMap = (): boolean => world.width >= 900;

/** A province shows its towns from this zoom */
export const townsFrom = (id: ProvinceId): number => world.provinceZoom[id] * 0.6;
