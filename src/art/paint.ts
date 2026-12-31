import { escapeHtml } from '../utils/dom';
import { LANDMARKS, type LandmarkArt } from './landmarks';
import { INK } from './shapes';

type Rgb = [red: number, green: number, blue: number];

const STICKER_BOX = '-8 -10 136 136';
const LIGHT: Rgb = [255, 250, 225];
const SHADE: Rgb = [96, 48, 72];

/** Mixes a hex color toward another color. amount 0 keeps it, 1 replaces it. */
export function mix(hex: string, toward: Rgb, amount: number): string {
  const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex;
  const channels = [1, 3, 5].map((start, i) => {
    const value = parseInt(full.slice(start, start + 2), 16);
    return Math.round(value * (1 - amount) + toward[i] * amount)
      .toString(16)
      .padStart(2, '0');
  });
  return '#' + channels.join('');
}

/**
 * Turns a flat drawing into a painted sticker: every color becomes a soft gradient lit from the
 * top left, and a thick dark outline goes around the whole shape.
 */
export function paint(body: string, viewBox: string, strokeWidth = 2.8): string {
  const gradientIds = new Map<string, string>();
  const shaded = body.replace(
    /fill="(#(?:[0-9a-f]{6}|[0-9a-f]{3}))"/gi,
    (_match, color: string) => {
      const id = gradientIds.get(color) ?? `g${gradientIds.size}`;
      gradientIds.set(color, id);
      return `fill="url(#${id})"`;
    },
  );
  const gradients = [...gradientIds].map(
    ([color, id]) =>
      `<linearGradient id="${id}" x1=".1" y1="0" x2=".75" y2="1">` +
      `<stop offset="0" stop-color="${mix(color, LIGHT, 0.38)}"/>` +
      `<stop offset=".45" stop-color="${color}"/>` +
      `<stop offset="1" stop-color="${mix(color, SHADE, 0.32)}"/></linearGradient>`,
  );
  const outline =
    `.o *{fill:${INK}!important;stroke:${INK}!important;stroke-width:6px!important;stroke-opacity:1!important}` +
    `.o [fill=none]{fill:none!important}`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">` +
    `<defs>${gradients.join('')}<style>${outline}</style></defs>` +
    `<g stroke="${INK}" stroke-width="${strokeWidth}" stroke-linejoin="round" stroke-linecap="round">` +
    `<g class="o">${body}</g>${shaded}</g></svg>`
  );
}

export const toImage = (svg: string): string => 'data:image/svg+xml,' + encodeURIComponent(svg);

const stickers = new Map<LandmarkArt, string>();
const scenes = new Map<LandmarkArt, string>();

function cached(store: Map<LandmarkArt, string>, name: LandmarkArt, make: () => string): string {
  let image = store.get(name);
  if (!image) {
    image = make();
    store.set(name, image);
  }
  return image;
}

/** A landmark as an <img> tag */
export function stickerHtml(name: LandmarkArt): string {
  const src = cached(stickers, name, () => toImage(paint(LANDMARKS[name](), STICKER_BOX)));
  return `<img src="${src}" alt="" width="130" height="130" draggable="false">`;
}

/** A landmark in a small landscape, for the framed pictures in the notebook */
export function sceneImage(name: LandmarkArt): string {
  return cached(scenes, name, () =>
    toImage(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#8fd3dc"/><stop offset="1" stop-color="#e6f5e4"/></linearGradient></defs><rect width="320" height="240" fill="url(#a)"/><g fill="#fff" opacity=".85"><path d="M22 62c0-14 20-18 25-7c10-9 26-2 23 9c10 1 9 13 0 13H24c-10 0-12-13-2-15z"/><path d="M228 44c0-12 17-15 21-6c9-7 22-1 20 8c8 1 8 11 0 11h-40c-9 0-10-11-1-13z"/></g><path d="M0 158C40 120 70 142 110 128S220 112 320 150V240H0Z" fill="#a9cf7a"/><path d="M0 188C70 172 250 172 320 190V240H0Z" fill="#74c6cf"/><path d="M30 206q9-6 18 0t18 0M230 214q9-6 18 0t18 0M150 230q9-6 18 0t18 0" fill="none" stroke="#e6fafa" stroke-width="4" stroke-linecap="round"/><svg x="66" y="22" width="192" height="192" viewBox="${STICKER_BOX}">${paint(
        LANDMARKS[name](),
        STICKER_BOX,
      )
        .replace(/id="g/g, 'id="q')
        .replace(/url\(#g/g, 'url(#q')}</svg></svg>`,
    ),
  );
}

/** The red "Been here" stamp */
export function stampHtml(date: string): string {
  return `<svg class="stamp" viewBox="0 0 136 136" role="img" aria-label="Visited"><g fill="none" stroke="#b7361c" stroke-width="4"><circle cx="68" cy="68" r="62" fill="#fbf4e1cc"/><circle cx="68" cy="68" r="51" stroke-width="2.500"/><path d="M12 53H124M12 85H124"/></g><g fill="#b7361c" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800"><text x="68" y="77" font-size="21">Been here</text><text x="68" y="107" font-size="14">${escapeHtml(date || 'Lakwatsa')}</text><text x="68" y="43" font-size="14">Region 2</text></g></svg>`;
}
