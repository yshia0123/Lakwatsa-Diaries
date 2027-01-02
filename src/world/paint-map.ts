import { mix } from '../art/paint';
import { INK } from '../art/shapes';
import { PROVINCES } from '../data/places';
import type { Bounds } from '../types';
import { clamp, get } from '../utils/dom';
import { provinceInView } from './landmarks';
import { trails } from './layout';
import { CAGAYAN_VALLEY_SHAPE, ISLAND_SHAPES, PROVINCE_SHAPES } from './outlines';
import { world, type Camera } from './state';

/*
 * Paints the sea and the land on two canvases, a bit larger than the screen. While the camera moves
 * they are only shifted and scaled, which any phone can do smoothly. They are painted again when the
 * camera settles or runs off the painted part.
 */

const EXTRA = 1.4;
const SEA = '#7fccd3';
/** The main sheet of paper: x, y, width, height */
const PAPER = [-85, -95, 1170, 2010] as const;

const seaCanvas = get<HTMLCanvasElement>('sea');
const landCanvas = get<HTMLCanvasElement>('land');
const seaContext = context(seaCanvas);
const landContext = context(landCanvas);

/** The camera the canvases were last painted for */
let painted: Camera | null = null;
let canvasWidth = 0;
let canvasHeight = 0;
let pixelRatio = 1;

function context(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const result = canvas.getContext('2d');
  if (!result) throw new Error('This browser cannot draw the map');
  return result;
}

export function resizeCanvases(): void {
  canvasWidth = Math.round(world.width * EXTRA);
  canvasHeight = Math.round(world.height * EXTRA);
  pixelRatio = Math.min(devicePixelRatio || 1, 2);
  painted = null;
  for (const canvas of [seaCanvas, landCanvas]) {
    canvas.width = Math.round(canvasWidth * pixelRatio);
    canvas.height = Math.round(canvasHeight * pixelRatio);
    Object.assign(canvas.style, {
      width: `${canvasWidth}px`,
      height: `${canvasHeight}px`,
      left: `${(world.width - canvasWidth) / 2}px`,
      top: `${(world.height - canvasHeight) / 2}px`,
    });
  }
}

/** Shifts and scales what is already painted */
export function glide(): void {
  if (!painted) return;
  const { x, y, zoom } = world.camera;
  const moveX = ((painted.x - x) * zoom).toFixed(2);
  const moveY = ((painted.y - y) * zoom).toFixed(2);
  const transform = `translate(${moveX}px,${moveY}px) scale(${(zoom / painted.zoom).toFixed(5)})`;
  seaCanvas.style.transform = transform;
  landCanvas.style.transform = transform;
}

/** True when gliding is no longer enough: too blurry, or an unpainted edge would show */
export function needsPainting(): boolean {
  if (!painted) return true;
  const { x, y, zoom } = world.camera;
  const scale = zoom / painted.zoom;
  const spareX = (canvasWidth * scale - world.width) / 2 - Math.abs(painted.x - x) * zoom;
  const spareY = (canvasHeight * scale - world.height) / 2 - Math.abs(painted.y - y) * zoom;
  return scale > (world.flight ? 4.6 : 2.1) || spareX < 0 || spareY < 0;
}

export function paintMap(time: number): void {
  painted = { ...world.camera };
  paintSea(time);
  paintLand();
  glide();
}

/** Copies a part of the visible map, in screen pixels, onto another canvas */
export function drawView(
  target: HTMLCanvasElement,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  const [w, h] = [width * pixelRatio, height * pixelRatio];
  const left = (x + (canvasWidth - world.width) / 2) * pixelRatio;
  const top = (y + (canvasHeight - world.height) / 2) * pixelRatio;
  target.width = Math.round(w);
  target.height = Math.round(h);
  const c = context(target);
  for (const canvas of [seaCanvas, landCanvas]) {
    c.drawImage(canvas, left, top, w, h, 0, 0, target.width, target.height);
  }
}

/** Draws the desk as it looks with the map taken off it */
export function drawDesk(target: HTMLCanvasElement): void {
  const { width, height } = world;
  paintSea(0, false);
  target.width = Math.round(width * pixelRatio);
  target.height = Math.round(height * pixelRatio);
  context(target).drawImage(
    seaCanvas,
    ((canvasWidth - width) / 2) * pixelRatio,
    ((canvasHeight - height) / 2) * pixelRatio,
    target.width,
    target.height,
    0,
    0,
    target.width,
    target.height,
  );
  paintSea(0);
}

/** The part of the screen the map's sheet of paper takes: left, top, width, height */
export function paperOnScreen(): [number, number, number, number] {
  const { x, y, zoom } = world.camera;
  const [paperX, paperY, paperWidth, paperHeight] = PAPER;
  const toScreenX = (mapX: number) => clamp((mapX - x) * zoom + world.width / 2, 0, world.width);
  const toScreenY = (mapY: number) => clamp((mapY - y) * zoom + world.height / 2, 0, world.height);
  const [left, top] = [toScreenX(paperX), toScreenY(paperY)];
  return [left, top, toScreenX(paperX + paperWidth) - left, toScreenY(paperY + paperHeight) - top];
}

/** Clears the canvas and lets everything after this be drawn in map units */
function useMapUnits(c: CanvasRenderingContext2D): void {
  const { x, y, zoom } = world.camera;
  const scale = zoom * pixelRatio;
  c.setTransform(
    scale,
    0,
    0,
    scale,
    (canvasWidth / 2 - x * zoom) * pixelRatio,
    (canvasHeight / 2 - y * zoom) * pixelRatio,
  );
}

/** The part of the map the canvas covers, plus some pixels around it */
function paintedArea(extraPixels = 0): Bounds {
  const { x, y, zoom } = world.camera;
  const halfWidth = (canvasWidth / 2 + extraPixels) / zoom;
  const halfHeight = (canvasHeight / 2 + extraPixels) / zoom;
  return [x - halfWidth, y - halfHeight, x + halfWidth, y + halfHeight];
}

/* ---- the desk and the sea ---- */

/** The same two numbers always give the same "random" number, from 0 to 1 */
function noise(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5;
  return value - Math.floor(value);
}

function paintDesk([left, top, right, bottom]: Bounds): void {
  const c = seaContext;
  const width = right - left;
  const plank = 150;
  const boardLength = 900;
  for (let row = Math.floor(top / plank); row <= bottom / plank; row++) {
    const y = row * plank;
    c.fillStyle = row % 2 ? '#835a4b' : '#906656';
    c.fillRect(left, y, width, plank);
    c.fillStyle = '#5a392f';
    c.fillRect(left, y - 3, width, 6);
    c.fillStyle = '#6f4a3e';
    for (let line = 1; line < 4; line++) {
      c.fillRect(left, y + line * 37 + noise(row, line) * 8, width, 1.6);
    }
    c.fillStyle = '#5a392f';
    const shift = noise(row, 9);
    for (let i = Math.floor(left / boardLength); i <= right / boardLength; i++) {
      c.fillRect((i + shift) * boardLength, y, 5, plank);
    }
  }
}

function paintPaper(
  x: number,
  y: number,
  width: number,
  height: number,
  angle: number,
  color: string,
  withCurrents = true,
): void {
  const c = seaContext;
  const [w, h] = [width, height];
  c.save();
  c.translate(x + w / 2, y + h / 2);
  c.rotate(angle);
  c.fillStyle = '#2d1a1555';
  c.fillRect(-w / 2 + 14, -h / 2 + 20, w, h);
  c.fillStyle = '#fffdf6';
  c.fillRect(-w / 2, -h / 2, w, h);
  c.beginPath();
  c.rect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36);
  c.fillStyle = color;
  c.fill();
  if (withCurrents) {
    c.clip();
    c.strokeStyle = '#ffffff66';
    c.lineWidth = 30;
    c.beginPath();
    c.moveTo(-w / 2, -h * 0.2);
    c.bezierCurveTo(-w * 0.2, -h * 0.4, 0, h * 0.1, w / 2, -h * 0.1);
    c.moveTo(-w * 0.3, h / 2);
    c.bezierCurveTo(-w * 0.1, h * 0.1, w * 0.2, h * 0.4, w / 2, h * 0.2);
    c.stroke();
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(-w * 0.1, -h / 2);
    c.bezierCurveTo(0, -h * 0.2, w * 0.3, -h * 0.2, w * 0.2, h / 2);
    c.stroke();
  }
  c.restore();
}

/* Broad currents, like the pale roads on a chart */
const CURRENTS = [
  { width: 46, path: 'M-200 330C200 200 130 620 520 560S980 180 1300 300' },
  { width: 30, path: 'M-200 1050C240 980 160 1360 430 1420S640 1800 1200 1760' },
  { width: 22, path: 'M1250 820C960 900 1040 1180 820 1240S760 1480 560 2000' },
].map(({ width, path }) => ({ width, shape: new Path2D(path) }));

function paintWaves(time: number, [left, top, right, bottom]: Bounds): void {
  const c = seaContext;
  // The grid doubles or halves with the zoom, so waves stay about the same size on screen
  const cell = 2 ** Math.round(Math.log2(76 / world.camera.zoom));
  const scale = cell / 76;
  const [x, y, width, height] = PAPER;
  const lastColumn = Math.min(right, x + width) / cell;
  const lastRow = Math.min(bottom, y + height) / cell;
  c.lineWidth = 3 * scale;
  for (let i = Math.floor(Math.max(left, x) / cell); i <= lastColumn; i++) {
    for (let j = Math.floor(Math.max(top, y) / cell); j <= lastRow; j++) {
      const random = noise(i, j);
      if (random < 0.28) continue;
      const waveX =
        (i + 0.15 + noise(j, i) * 0.6) * cell + Math.sin(time / 900 + random * 6) * 4 * scale;
      const waveY =
        (j + 0.2 + random * 0.5) * cell + Math.cos(time / 1100 + random * 9) * 2.5 * scale;
      const size = (7 + random * 4) * scale;
      c.strokeStyle = random > 0.66 ? '#5fb4c0' : '#d9f4f0';
      c.globalAlpha = 0.55 + 0.4 * Math.sin(time / 1300 + random * 20);
      c.beginPath();
      c.moveTo(waveX - size, waveY);
      c.quadraticCurveTo(waveX - size / 2, waveY - size * 0.75, waveX, waveY);
      c.quadraticCurveTo(waveX + size / 2, waveY - size * 0.75, waveX + size, waveY);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}

export function paintSea(time: number, withPaper = true): void {
  const c = seaContext;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = SEA;
  c.fillRect(0, 0, seaCanvas.width, seaCanvas.height);
  useMapUnits(c);

  const area = paintedArea();
  const [x, y, width, height] = PAPER;
  const onlySea =
    area[0] > x + 20 && area[1] > y + 20 && area[2] < x + width - 20 && area[3] < y + height - 20;
  if (!onlySea) {
    paintDesk(area);
    paintPaper(-560, 240, 800, 1250, -0.13, '#a9dbd8');
    paintPaper(820, 120, 860, 1180, 0.12, '#a9dbd8');
    paintPaper(640, 1180, 900, 900, -0.09, '#bfe4dc');
    paintPaper(-420, 1350, 820, 800, 0.1, '#bfe4dc');
    if (!withPaper) return;
    paintPaper(...PAPER, 0, SEA, false);
  }

  c.save();
  c.beginPath();
  c.rect(x + 18, y + 18, width - 36, height - 36);
  c.clip();
  c.lineCap = 'round';
  c.strokeStyle = '#a4dfe0';
  for (const current of CURRENTS) {
    c.lineWidth = current.width;
    c.stroke(current.shape);
  }
  paintWaves(time, area);
  c.restore();
}

/* ---- the land ---- */

function overlaps(bounds: Bounds, area: Bounds, offsetY = 0): boolean {
  return (
    bounds[0] < area[2] &&
    bounds[2] > area[0] &&
    bounds[1] + offsetY < area[3] &&
    bounds[3] + offsetY > area[1]
  );
}

function paintLand(): void {
  const c = landContext;
  const { zoom } = world.camera;
  const pixel = 1 / zoom;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, landCanvas.width, landCanvas.height);
  useMapUnits(c);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const area = paintedArea(40);

  ISLAND_SHAPES.forEach((island, index) => {
    const regions = island.regions.filter((r) => overlaps(r.bounds, area, island.offsetY));
    const provinces = index === 0 ? PROVINCE_SHAPES.filter((p) => overlaps(p.bounds, area)) : [];
    if (!regions.length && !provinces.length) return;

    const whole = new Path2D();
    for (const region of regions) whole.addPath(region.shape);
    for (const province of provinces) whole.addPath(province.whole);
    const pieces = provinces.length ? [whole, CAGAYAN_VALLEY_SHAPE] : [whole];
    const outline = (width: number, color: string) => {
      c.lineWidth = width * pixel;
      c.strokeStyle = color;
      for (const piece of pieces) c.stroke(piece);
    };
    const fill = (color: string) => {
      c.fillStyle = color;
      for (const piece of pieces) c.fill(piece);
    };

    c.save();
    c.translate(0, island.offsetY);

    // Shallow water, then the thickness of the paper, then a dark edge and a cream border
    const grow = clamp(Math.sqrt(zoom / world.countryZoom), 1, 2.4);
    outline(34 * grow, '#97dcdc');
    outline(20 * grow, '#c4efe6');
    c.save();
    c.translate(1.5 * pixel, 6 * pixel * grow);
    outline(9, '#a98a58');
    fill('#a98a58');
    c.restore();
    outline(10, INK);
    outline(6, '#fff6d8');
    fill(island.color);

    for (const region of regions) {
      const tint = 0.13 * (1 + (region.index % 3));
      c.fillStyle = mix(island.color, region.index % 2 ? [255, 248, 200] : [70, 110, 60], tint);
      c.fill(region.shape);
      c.lineWidth = 1.5 * pixel;
      c.strokeStyle = '#fff6d8aa';
      c.stroke(region.shape);
    }

    // Region 2 is one red shape from far away, and turns into its provinces up close
    const { regionZoom } = world;
    const closeness = clamp((zoom - regionZoom * 0.55) / (regionZoom * 0.4), 0, 1);
    for (const province of provinces) {
      const { color } = PROVINCES[province.id];
      c.fillStyle = '#e8603c';
      c.fill(province.whole);
      if (!closeness) continue;
      c.globalAlpha = closeness;
      c.fillStyle = mix(color, [255, 246, 216], 0.55);
      c.fill(province.whole);
      c.fillStyle = color;
      c.fill(province.withPages);
      c.lineWidth = 1.6 * pixel;
      c.strokeStyle = '#fff6d8';
      c.stroke(province.whole);
      c.globalAlpha = 1;
    }
    c.restore();
  });

  paintTrails(area);
}

function paintTrails([left, top, right, bottom]: Bounds): void {
  const c = landContext;
  const { zoom } = world.camera;
  const openProvince = provinceInView();
  for (const trail of trails) {
    const visible =
      trail.view === 'home' ? zoom < world.regionZoom * 0.7 : trail.view === openProvince;
    if (!visible) continue;
    const size = clamp((zoom / trail.zoom) ** 0.6, 0.7, 2.2) / zoom;
    c.lineWidth = 1.7 / zoom;
    c.strokeStyle = '#6b5a3f';
    c.fillStyle = '#d8caa2';
    c.beginPath();
    for (const [x, y, angle] of trail.stones) {
      if (x < left || x > right || y < top || y > bottom) continue;
      c.moveTo(x + Math.cos(angle) * 5.2 * size, y + Math.sin(angle) * 5.2 * size);
      c.ellipse(x, y, 5.2 * size, 3.7 * size, angle, 0, Math.PI * 2);
    }
    c.fill();
    c.stroke();
  }
}
