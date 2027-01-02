import { INK } from './shapes';
import { paint, toImage } from './paint';

/* The flowers on the covers and the corners of the notebook. */

const kalachuchi = (x: number, y: number, s: number, r: number) =>
  `<g transform="translate(${x} ${y})rotate(${r})scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0C-17-10-17-36 3-40C19-34 15-12 0 0Z" fill="#fffaf0"/><path transform="rotate(${a})" d="M0 0C-7-8-7-20 1-23C8-18 6-8 0 0Z" fill="#f6b73c" stroke="none"/>`).join('')}</g>`;
const leaf = (x: number, y: number, r: number, s = 1) =>
  `<g transform="translate(${x} ${y})rotate(${r})scale(${s})"><path d="M0 0C-22-22-18-62 2-84C20-60 22-22 0 0Z" fill="#6fa04a"/><path d="M0-4L2-70"/></g>`;
const BRANCH = `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-10 250C40 236 60 190 66 130L80 132C80 170 74 200 60 224C110 220 150 236 200 226L202 240C140 254 90 246 -10 290Z" fill="#a57b62"/>${leaf(70, 136, -38)}${leaf(76, 134, 34)}${leaf(204, 232, 62)}${leaf(196, 236, 118, 0.8)}${leaf(40, 232, -30, 0.8)}${kalachuchi(72, 122, 1.15, 8)}${kalachuchi(38, 168, 0.95, 40)}${kalachuchi(112, 164, 0.85, -14)}${kalachuchi(196, 226, 1.1, 22)}${kalachuchi(142, 236, 0.9, -30)}</g>`;
const gumamela = (x: number, y: number, s: number, r: number) =>
  `<g transform="translate(${x} ${y})rotate(${r})scale(${s})">${[0, 72, 144, 216, 288].map((q) => `<path transform="rotate(${q})" d="M0 0C-14-8-26-24-17-40C-12-46-6-42-1-46C6-42 13-47 18-38C25-22 13-8 0 0Z" fill="#f2703a"/><path transform="rotate(${q})" d="M0-6C-3-16-4-24-3-32M2-7C5-16 7-22 8-29" fill="none" stroke="#c9472a" stroke-width="2"/>`).join('')}<circle r="9" fill="#a92d2f" stroke="none"/><path d="M0 0C6-8 14-12 24-16" fill="none" stroke="#ffd95e" stroke-width="5"/><circle cx="26" cy="-17" r="4" fill="#ffd95e"/></g>`;

/** Ready-made images: white kalachuchi branch, orange gumamela */
export const FLOWERS = {
  white: toImage(paint(BRANCH, '-24 48 318 250', 3)),
  orange: toImage(
    paint(
      leaf(60, 120, -60, 1.1) +
        leaf(90, 150, -130, 1.1) +
        leaf(150, 150, 150, 1.2) +
        leaf(190, 120, 70, 1.2) +
        leaf(130, 80, 10, 1.1) +
        leaf(180, 70, 40) +
        leaf(70, 80, -25) +
        gumamela(86, 104, 1.2, 0) +
        gumamela(170, 96, 1.05, 30) +
        gumamela(130, 160, 1.15, -20),
      '-36 -22 336 278',
      3,
    ),
  ),
};
