import { get, prefersCalm } from '../utils/dom';
import { keepOnMap, moveCamera } from './camera';
import { listenForGestures } from './gestures';
import { createLandmarks, placeLandmarks } from './landmarks';
import { arrange } from './layout';
import { glide, needsPainting, paintMap, paintSea, resizeCanvases } from './paint-map';
import { world } from './state';

/* Starts the map and keeps it moving. */

const SETTLE_MS = 70;
const WAVE_MS = 110;

let lastMove = 0;
let lastWave = 0;
/** The canvases were shifted and need a clean repaint once the camera rests */
let gliding = false;

function frame(time: number): void {
  requestAnimationFrame(frame);
  if (document.hidden || !world.width) return;
  if (world.busy) {
    // A waiting flight starts once the notebook is still. Dragging the map works right away.
    if (world.flight) world.flight.startedAt = time;
    if (world.flight || !world.dirty) return;
  }
  moveCamera(time);

  if (world.dirty) {
    world.dirty = false;
    lastMove = time;
    if (needsPainting()) {
      paintMap(time);
      lastWave = time;
    } else {
      glide();
      gliding = true;
    }
    placeLandmarks();
  } else if (gliding && time - lastMove > SETTLE_MS) {
    gliding = false;
    paintMap(time);
    lastWave = time;
    placeLandmarks(true);
  } else if (!gliding && time - lastWave > WAVE_MS && !world.covered && !prefersCalm()) {
    const started = performance.now();
    paintSea(time);
    const took = performance.now() - started;
    // On slow devices the waves move less often, so the rest stays smooth
    lastWave = time + (took > 30 ? took * 8 : 0);
  }
}

function measure(): void {
  const { clientWidth, clientHeight } = get('world');
  world.width = clientWidth;
  world.height = clientHeight;
  resizeCanvases();
  arrange();
  world.dirty = true;
}

export function resizeWorld(): void {
  measure();
  keepOnMap();
}

export function startWorld(): void {
  createLandmarks();
  measure();
  listenForGestures();
  requestAnimationFrame(frame);
}
