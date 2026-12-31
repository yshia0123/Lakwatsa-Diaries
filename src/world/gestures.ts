import type { Point } from '../types';
import { clamp, get, prefersCalm } from '../utils/dom';
import { flyCloser, keepOnMap, zoomAt } from './camera';
import { landmarks, shownAt } from './landmarks';
import { world } from './state';

/* Dragging, pinching, double tapping, the mouse wheel and the keyboard. */

const DRAG_START = 8;
const DOUBLE_TAP_MS = 320;
const DOUBLE_TAP_DISTANCE = 30;

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function listenForGestures(): void {
  const element = get('world');
  const fingers = new Map<number, Point>();
  let dragging = false;
  let startPoint: Point = [0, 0];
  let lastMoveAt = 0;
  let speed: Point = [0, 0];
  let lastTap: { at: number; point: Point } | null = null;

  const pointOf = (event: MouseEvent): Point => {
    const box = element.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const pan = (dx: number, dy: number) => {
    world.camera.x -= dx / world.camera.zoom;
    world.camera.y -= dy / world.camera.zoom;
  };

  element.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button) return;
    world.flight = null;
    world.drift = null;
    fingers.set(event.pointerId, pointOf(event));
    dragging = fingers.size > 1;
    if (!dragging) {
      startPoint = pointOf(event);
      lastMoveAt = event.timeStamp;
      speed = [0, 0];
    }
  });

  addEventListener('pointermove', (event) => {
    const before = fingers.get(event.pointerId);
    if (!before) return;
    const now = pointOf(event);
    const dx = now[0] - before[0];
    const dy = now[1] - before[1];

    if (fingers.size === 1) {
      if (!dragging && distance(now, startPoint) < DRAG_START) return;
      dragging = true;
      element.classList.add('grab');
      pan(dx, dy);
      const elapsed = Math.max(1, event.timeStamp - lastMoveAt);
      speed = [(dx / elapsed) * 16, (dy / elapsed) * 16];
      lastMoveAt = event.timeStamp;
      keepOnMap();
    } else if (fingers.size === 2) {
      const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1];
      if (!other) return;
      pan(dx / 2, dy / 2);
      const factor = (distance(now, other) || 1) / (distance(before, other) || 1);
      zoomAt(factor, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
    }
    fingers.set(event.pointerId, now);
    world.activeProvince = null;
    world.dirty = true;
  });

  const lift = (event: PointerEvent) => {
    if (!fingers.delete(event.pointerId) || fingers.size) return;
    element.classList.remove('grab');
    const wasMoving = event.timeStamp - lastMoveAt < 60;
    if (dragging && wasMoving && !prefersCalm()) world.drift = { x: speed[0], y: speed[1] };
  };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);

  element.addEventListener(
    'click',
    (event) => {
      // A drag that ends on a landmark is not a tap
      if (dragging && event.detail) {
        event.preventDefault();
        event.stopPropagation();
        dragging = false;
        return;
      }
      if (event.target instanceof Element && event.target.closest('.pin')) return;
      const point = pointOf(event);
      const isDouble =
        lastTap &&
        event.timeStamp - lastTap.at < DOUBLE_TAP_MS &&
        distance(point, lastTap.point) < DOUBLE_TAP_DISTANCE;
      if (isDouble) flyCloser(...point);
      lastTap = isDouble ? null : { at: event.timeStamp, point };
    },
    true,
  );

  element.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      world.flight = null;
      world.activeProvince = null;
      const pixels = clamp(event.deltaY * (event.deltaMode ? 16 : 1), -120, 120);
      // Pinching on a trackpad arrives as a wheel event with ctrl held
      zoomAt(Math.exp(-pixels * (event.ctrlKey ? 0.01 : 0.0022)), ...pointOf(event));
    },
    { passive: false },
  );

  // Stop Safari from zooming the whole page
  for (const name of ['gesturestart', 'gesturechange']) {
    document.addEventListener(name, (event) => event.preventDefault());
  }
  element.addEventListener('dragstart', (event) => event.preventDefault());

  // Tabbing to a landmark with the keyboard brings it into view
  element.addEventListener('focusin', (event) => {
    const landmark = landmarks.find((item) => item.element === event.target);
    if (!landmark?.element.matches(':focus-visible')) return;
    const [mapX, mapY] = shownAt(landmark);
    const { camera, width, height } = world;
    const x = (mapX - camera.x) * camera.zoom + width / 2;
    const y = (mapY - camera.y) * camera.zoom + height / 2;
    if (x < 50 || x > width - 50 || y < 90 || y > height - 120) {
      camera.x = mapX;
      camera.y = mapY;
      keepOnMap();
      world.dirty = true;
    }
    for (const box of [element, get('pins')]) box.scrollTo(0, 0);
  });
}
