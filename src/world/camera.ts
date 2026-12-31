import type { Bounds } from '../types';
import { clamp, prefersCalm } from '../utils/dom';
import { COUNTRY_BOUNDS } from './outlines';
import { world, type Camera } from './state';

/** A part of the screen, in pixels */
export interface ScreenArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface FlyOptions {
  minZoom?: number;
  maxZoom?: number;
  /** Jump there without the flight */
  instant?: boolean;
}

const minZoom = (): number => world.countryZoom * 0.82;
const maxZoom = (): number => Math.max(14, world.provinceZoom.batanes * 2.2);

/** Keeps the camera from wandering off the map */
export function keepOnMap(): void {
  const { camera, width, height } = world;
  camera.zoom = clamp(camera.zoom, minZoom(), maxZoom());
  const [left, top, right, bottom] = COUNTRY_BOUNDS;
  const quarterWidth = width / 4 / camera.zoom;
  const quarterHeight = height / 4 / camera.zoom;
  camera.x = clamp(
    camera.x,
    Math.min(left - 60 + quarterWidth, 500),
    Math.max(right + 60 - quarterWidth, 500),
  );
  camera.y = clamp(
    camera.y,
    Math.min(top - 60 + quarterHeight, 900),
    Math.max(bottom + 80 - quarterHeight, 900),
  );
}

function startFlight(to: Camera, duration: number): void {
  if (prefersCalm() || !duration) {
    world.camera = to;
    world.flight = null;
    world.dirty = true;
    return;
  }
  world.flight = { from: { ...world.camera }, to, startedAt: performance.now(), duration };
}

/** Moves the camera so an area of the map fits inside a part of the screen */
export function flyTo(bounds: Bounds, screen: ScreenArea, options: FlyOptions = {}): void {
  const [left, top, right, bottom] = bounds;
  const fit = Math.min(
    (screen.right - screen.left) / (right - left || 1e-6),
    (screen.bottom - screen.top) / (bottom - top || 1e-6),
    options.maxZoom ?? Infinity,
  );
  const zoom = Math.max(fit, options.minZoom ?? 0);
  world.drift = null;
  startFlight(
    {
      zoom,
      x: (left + right) / 2 + (world.width / 2 - (screen.left + screen.right) / 2) / zoom,
      y: (top + bottom) / 2 + (world.height / 2 - (screen.top + screen.bottom) / 2) / zoom,
    },
    options.instant ? 0 : 900,
  );
}

export function zoomBy(factor: number): void {
  const zoom = clamp(world.camera.zoom * factor, minZoom(), maxZoom());
  startFlight({ ...world.camera, zoom }, 320);
}

/** Zooms while keeping the same map point under the finger or mouse */
export function zoomAt(factor: number, x: number, y: number): void {
  const { camera } = world;
  const zoom = clamp(camera.zoom * factor, minZoom(), maxZoom());
  const shift = 1 / camera.zoom - 1 / zoom;
  camera.x += (x - world.width / 2) * shift;
  camera.y += (y - world.height / 2) * shift;
  camera.zoom = zoom;
  keepOnMap();
  world.dirty = true;
}

/** Double tap: glide closer to that spot */
export function flyCloser(x: number, y: number): void {
  const { camera } = world;
  const zoom = Math.min(camera.zoom * 2, maxZoom());
  const shift = 1 / camera.zoom - 1 / zoom;
  startFlight(
    {
      zoom,
      x: camera.x + (x - world.width / 2) * shift,
      y: camera.y + (y - world.height / 2) * shift,
    },
    320,
  );
}

const easeInOut = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Advances a flight or a flick by one frame */
export function moveCamera(time: number): void {
  const { flight, drift, camera } = world;
  if (flight) {
    const { from, to } = flight;
    const progress = clamp((time - flight.startedAt) / flight.duration, 0, 1);
    const eased = easeInOut(progress);
    const ratio = to.zoom / from.zoom;
    const zoom = from.zoom * ratio ** eased;
    // While zooming, this keeps the target moving in a straight line on screen
    const travel = Math.abs(ratio - 1) < 0.02 ? eased : (1 - from.zoom / zoom) / (1 - 1 / ratio);
    world.camera =
      progress === 1
        ? { ...to }
        : { zoom, x: from.x + (to.x - from.x) * travel, y: from.y + (to.y - from.y) * travel };
    if (progress === 1) world.flight = null;
    world.dirty = true;
  } else if (drift) {
    camera.x -= drift.x / camera.zoom;
    camera.y -= drift.y / camera.zoom;
    drift.x *= 0.92;
    drift.y *= 0.92;
    if (Math.hypot(drift.x, drift.y) < 0.3) world.drift = null;
    keepOnMap();
    world.dirty = true;
  }
}
