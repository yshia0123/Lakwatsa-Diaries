import { toImage } from './paint';

/* Small drawings for the notebook pages: a film canister, pencil scribble, grass and icons. */

const LINE = '#27514a';

/** A 35 mm film canister. The strip comes out of its right side. */
export const FILM_CAN = toImage(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 190"><defs>
    <linearGradient id="a"><stop stop-color="#1e5a47"/><stop offset=".3" stop-color="#58a883"/><stop offset=".62" stop-color="#2f7d62"/><stop offset="1" stop-color="#184a3a"/></linearGradient>
    <linearGradient id="b"><stop stop-color="#1c1d20"/><stop offset=".3" stop-color="#74777d"/><stop offset=".6" stop-color="#36383c"/><stop offset="1" stop-color="#141517"/></linearGradient>
    <linearGradient id="c"><stop stop-color="#d9b53f"/><stop offset=".3" stop-color="#fff0a8"/><stop offset=".65" stop-color="#f2cf58"/><stop offset="1" stop-color="#b98f2a"/></linearGradient></defs>
    <g stroke="#1f2f2b" stroke-width="3" stroke-linejoin="round">
    <path d="M92 30H106V160H92Z" fill="#26272a"/>
    <rect x="34" y="3" width="30" height="20" rx="5" fill="url(#b)"/>
    <path d="M6 22Q49 12 92 22V168Q49 180 6 168Z" fill="url(#a)"/>
    <path d="M6 60Q49 68 92 60V128Q49 136 6 128Z" fill="url(#c)"/>
    <path d="M2 20Q49 8 96 20V34Q49 44 2 34ZM2 156Q49 166 96 156V172Q49 186 2 172Z" fill="url(#b)"/></g>
    <g font-family="Grandstander,'Comic Sans MS',sans-serif" font-weight="800" text-anchor="middle" fill="#1f4a3c"><text x="49" y="92" font-size="30">200</text><text x="49" y="115" font-size="17">35 mm</text></g></svg>`,
);

/** An unused frame, coloured in with a soft pencil */
export const SCRIBBLE = toImage(
  (() => {
    let d = 'M-8 12';
    for (let i = 0; i < 46; i++) {
      const wobble = Math.sin(i * 12.9) * 7;
      d +=
        i % 2
          ? `L${i * 9 - 130 + wobble} ${150 + wobble}`
          : `L${i * 9 - 8 - wobble} ${-10 + wobble}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 132" preserveAspectRatio="none"><rect width="176" height="132" fill="#8f9491"/><path d="${d}" fill="none" stroke="#4a4f4d" stroke-width="5" stroke-linejoin="round" opacity=".85"/></svg>`;
  })(),
);

/** Grass and little flowers that grow at the foot of the page title */
const GRASS_BLADES = [4, 14, 23, 34, 44, 55, 66, 76, 88]
  .map((x, i) => {
    const height = 20 + ((i * 13) % 17);
    const lean = (i % 3) * 5 - 5;
    return `<path d="M${x - 6} 46Q${x - 3} ${46 - height * 0.6} ${x + lean} ${46 - height}Q${x + 5} ${46 - height * 0.5} ${x + 7} 46Z" fill="${i % 2 ? '#4f9e72' : '#2f7d62'}"/>`;
  })
  .join('');
const daisy = (x: number, y: number, s: number, petal: string, eye: string) =>
  `<g transform="translate(${x} ${y})scale(${s})">${[0, 72, 144, 216, 288].map((r) => `<ellipse transform="rotate(${r})" cy="-8" rx="6" ry="7.500" fill="${petal}"/>`).join('')}<circle r="4.500" fill="${eye}"/></g>`;
export const GRASS = toImage(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 104 50"><g stroke="#fff" stroke-width="2" stroke-linejoin="round">${GRASS_BLADES}${daisy(20, 31, 0.95, '#ffffff', '#f4c244')}${daisy(62, 34, 0.8, '#f8d35a', '#ffffff')}</g></svg>`,
);

const icon = (body: string): string =>
  `<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><g stroke="${LINE}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`;

export const ICONS = {
  clipboard: icon(
    '<rect x="5" y="5" width="22" height="25" rx="4" fill="#3f9475"/><rect x="8.500" y="9" width="15" height="17.500" rx="2" fill="#fff"/><path d="M11.500 14.500h9M11.500 18.500h9M11.500 22.500h6"/><rect x="11" y="2" width="10" height="6.500" rx="2.500" fill="#f8d35a"/>',
  ),
  weather: icon(
    '<circle cx="12" cy="12" r="5.500" fill="#f8d35a"/><path d="M12 2.500v1.500M3 12h1.500M5.500 5.500l1 1M18.500 5.500l-1 1"/><path d="M11 27a5 5 0 0 1 .5-10 7 7 0 0 1 13-.5A5.300 5.300 0 0 1 24 27Z" fill="#d6eef2"/>',
  ),
  temperature: icon(
    '<path d="M13 18V6a3.500 3.500 0 0 1 7 0v12a6.500 6.500 0 1 1-7 0Z" fill="#fff"/><path d="M16.500 11v12" stroke="#e0653f" stroke-width="3"/><circle cx="16.500" cy="23.500" r="3" fill="#e0653f" stroke="none"/><path d="M24 8h3M24 13h3"/>',
  ),
  mood: icon(
    '<path d="M16 27C4 19 4 8 10.500 7c3-.4 4.700 1.600 5.500 3.500C16.800 8.600 18.500 6.600 21.500 7 28 8 28 19 16 27Z" fill="#f6b3bf"/>',
  ),
};
