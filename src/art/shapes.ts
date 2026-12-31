/* Small drawing helpers. Each one returns a piece of SVG, drawn in a 120 x 120 box. */

/** The dark brown used for every outline */
export const INK = '#4b2e2a';

export const path = (d: string, fill = 'none', extra = ''): string =>
  `<path d="${d}" fill="${fill}" ${extra}/>`;

export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string): string =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;

export const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

export const group = (transform: string, body: string): string =>
  `<g transform="${transform}">${body}</g>`;

/** Shapes without an outline */
export const plain = (body: string): string => `<g stroke="none">${body}</g>`;

/** One small five-petal blossom */
const bloomlet = (x: number, y: number, c: string) =>
  [0, 72, 144, 216, 288]
    .map(
      (r) =>
        `<ellipse transform="translate(${x} ${y})rotate(${r})" cx="0" cy="-2.6" rx="1.9" ry="2.7" fill="${c}" stroke-width="1"/>`,
    )
    .join('') + `<circle cx="${x}" cy="${y}" r="1.300" fill="#ffe28a" stroke="none"/>`;
/** Leafy bush. Bigger ones get a few blossoms. */
export const bush = (x: number, y: number, s = 1, c = '#8dbb55') =>
  group(
    `translate(${x} ${y})scale(${s})`,
    path(
      'M-17 1C-25-3-22-14-15-14C-15-24-4-28 1-22C8-28 17-22 15-14C23-13 23-1 16 1C8 4-8 4-17 1Z',
      '#5f8f45',
    ) +
      plain(
        path('M-16-4C-19-10-13-14-9-11C-9-20 1-23 4-16C10-21 16-14 12-9C6-6-8-2-16-4Z', c) +
          path(
            'M-9-12C-8-18 0-20 3-15C-1-16-5-15-9-12ZM6-15C9-18 14-15 12-10C11-13 9-15 6-15Z',
            '#ffffff66',
          ),
      ) +
      path('M-10-3l3-4M0-2l2-5M9-3l3-3', 'none', 'stroke-width="1.6"') +
      (s > 0.62
        ? bloomlet(-7, -9, x % 3 ? '#f7a35c' : '#f7b3c2') +
          bloomlet(7, -7, x % 2 ? '#fff6e6' : '#f7a35c')
        : ''),
  );
/** Coconut palm */
export const palm = (x: number, y: number, s = 1) =>
  group(
    `translate(${x} ${y})scale(${s})`,
    path('M-4 0C-1-14-1-24 3-36L9-35C6-22 6-12 6 0Z', '#b98150') +
      path('M-2-9l6 1M0-18l6 1M2-26l6 1', 'none', 'stroke-width="1.6"') +
      path(
        'M6-36C-6-50-18-44-22-32C-14-38-4-38 6-36C18-50 30-44 33-31C24-38 16-38 6-36C4-26-2-22-10-20C-8-30-2-34 6-36C14-32 18-26 20-18C22-28 16-34 6-36Z',
        '#6fae4e',
      ) +
      path(
        'M6-36C-3-43-12-42-18-37M6-36C16-43 24-41 29-36',
        'none',
        'stroke="#cbe58f" stroke-width="1.8"',
      ) +
      ellipse(3, -32, 3, 3.4, '#a3704c') +
      ellipse(9, -31, 3, 3.4, '#a3704c'),
  );
/** Grassy ground with a dirt edge, pebbles and flowers */
export const land = (c = '#a9c766', s = '#c9a26c') =>
  path(
    'M5 98C3 89 30 84 60 84S117 89 115 98C113 109 98 108 91 114C80 110 70 119 58 116C46 119 40 111 28 113C18 108 7 108 5 98Z',
    s,
  ) +
  path('M18 109l5-4M44 114l4-5M72 114l3-5M97 108l3-4', 'none', 'stroke-width="1.6"') +
  path(
    'M6 96C8 88 33 84 60 84S112 88 114 96C110 103 101 99 95 104C88 100 82 107 74 104C66 108 58 102 50 106C42 102 36 107 28 103C20 105 10 103 6 96Z',
    c,
  ) +
  plain(path('M14 95C22 89 44 87 62 87C46 90 28 91 14 95Z', '#ffffff55')) +
  ellipse(36, 101, 3, 2, '#e8ddc8') +
  ellipse(84, 100, 3.4, 2.2, '#e8ddc8') +
  bloomlet(26, 99, '#fff6e6') +
  bloomlet(94, 98, '#f7a35c');
/** A disc of water for landmarks that stand in the sea */
export const sea = () =>
  path('M4 99C6 87 34 83 60 83S114 87 116 99S88 116 60 116S2 111 4 99Z', '#5fb9c6') +
  plain(path('M10 98C14 90 36 87 60 87S106 90 110 98C98 92 80 92 60 92S22 92 10 98Z', '#b9ebe6')) +
  path('M24 106q6-5 12 0t12 0M70 109q6-5 12 0t12 0', 'none', 'stroke="#eafafa" stroke-width="2.5"');
/** Pine tree */
export const pine = (x: number, y: number, s = 1, c = '#7aa84e') =>
  group(
    `translate(${x} ${y})scale(${s})`,
    rect(-3, -6, 6, 8, '#8a5a44') +
      path('M0-46L13-28L8-28L17-14L11-14L20-2C8 3-8 3-20-2L-11-14L-17-14L-8-28L-13-28Z', c),
  );
