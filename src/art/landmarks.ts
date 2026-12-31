import { INK, bush, ellipse, group, land, palm, path, pine, plain, rect, sea } from './shapes';

/* Every landmark drawing. To add one, write a function that returns SVG and give it a name. */

/** Brick and stone churches share one shape; colors and tower change */
const church = (wall: string, roof: string, tower: 'square' | 'round', dome = false) =>
  land() +
  (tower === 'round'
    ? path('M84 94V44C84 38 106 38 106 44V94Z', wall) +
      path('M82 44C84 28 106 28 108 44Z', roof) +
      path('M84 60H106M84 76H106') +
      path('M91 58V51a4 4 0 0 1 8 0V58Z', INK)
    : path('M83 95V36H106V95Z', wall) +
      path('M79 37L94.5 20L110 37Z', roof) +
      path('M83 56H106M83 75H106') +
      path('M90 54V47a4.500 4.500 0 0 1 9 0V54Z', INK)) +
  (dome ? path('M28 46C28 24 68 24 68 46Z', roof) + path('M48 29V16M43 21H53') : '') +
  path(
    'M14 96V58C22 58 24 50 26 44C36 44 40 38 48 28C56 38 60 44 70 44C72 50 74 58 82 58V96Z',
    wall,
  ) +
  (dome ? '' : path('M48 28V15M43 20H53')) +
  path(
    'M19 72h5M31 71h6M58 71h6M72 72h6M31 88h5M59 88h6M34 60h6M56 60h6',
    'none',
    'stroke-opacity=".45" stroke-width="1.6"',
  ) +
  path('M14 66H82M28 66V96M68 66V96') +
  path('M39 96V80a9 9 0 0 1 18 0V96Z', '#7a4a3a') +
  ellipse(48, 54, 6, 6, '#8ed0d6') +
  path('M18 90V80a3.500 3.500 0 0 1 7 0V90ZM71 90V80a3.500 3.500 0 0 1 7 0V90Z', '#8ed0d6') +
  bush(14, 100, 0.6) +
  bush(78, 102, 0.55);
/** Lighthouse with its keeper's house */
const lighthouse = (c: string, roof: string) =>
  land() +
  path('M20 96C24 78 50 74 62 78C82 72 100 82 102 96Z', '#8dbb55') +
  rect(68, 72, 30, 18, '#fff3dc') +
  path('M64 73L83 58L102 73Z', roof) +
  rect(79, 79, 8, 11, '#7a4a3a') +
  path('M38 88L43 38H61L66 88Z', '#fffaf0') +
  path('M41.500 54H62.500L64 68H40Z', c) +
  rect(38, 32, 28, 7, c, 2) +
  rect(43, 18, 18, 14, '#ffe28a') +
  path('M52 18V32') +
  path('M39 19L52 5L65 19Z', roof) +
  path('M48 88V79a4 4 0 0 1 8 0V88Z', '#7a4a3a') +
  bush(24, 98, 0.7) +
  bush(98, 99, 0.6);
/** Waterfall between two cliffs */
const falls = (c = '#7f8f5b') =>
  path('M8 98C10 60 16 34 34 26C48 14 76 14 88 28C106 38 110 64 112 98Z', c) +
  path('M20 60l10-8M94 58l-9-9M22 80l8-5M100 80l-8-6') +
  path('M42 98C40 70 44 46 46 26H76C76 48 82 72 80 98Z', '#8edbe0') +
  path(
    'M53 32C52 52 50 72 50 90M61 30V84M69 32C70 50 72 70 72 88',
    'none',
    'stroke="#fff" stroke-width="4"',
  ) +
  path('M10 100C16 90 36 92 60 92S106 90 110 100S86 114 60 114S6 110 10 100Z', '#5fb9c6') +
  path(
    'M36 97C38 88 48 92 50 90C54 84 62 86 66 90C74 88 84 90 84 97C74 102 46 102 36 97Z',
    '#fff',
  ) +
  bush(28, 34, 0.95) +
  bush(90, 38, 0.9, '#a9c766') +
  bush(16, 98, 0.75) +
  bush(104, 98, 0.7);
/** Cave mouth with light falling in */
const cave = (glow = '#ffe28a', extra = '') =>
  land() +
  path('M8 96C8 60 26 22 58 20C94 18 112 60 112 96Z', '#a48f7a') +
  path('M22 70l10-10M96 62l-8-9M34 40l8-5') +
  path('M28 96C28 66 42 44 60 44S94 66 94 96Z', '#4a3440') +
  plain(path('M54 44L68 44L82 96H42Z', glow, 'opacity=".75"')) +
  path('M36 64L40 78L45 54M76 52L80 70L84 62', '#c9b59c') +
  extra +
  bush(20, 36, 0.8) +
  bush(92, 34, 0.75, '#a9c766') +
  bush(12, 98, 0.7) +
  bush(106, 98, 0.7);

export const LANDMARKS = {
  basco: () => lighthouse('#e8685a', '#e8685a'),
  engano: () => lighthouse('#6d9fc0', '#b5523f'),
  hills: () =>
    sea() +
    path(
      'M8 96C10 74 26 60 42 66C54 44 82 42 92 66C104 66 112 82 112 96C90 106 30 106 8 96Z',
      '#9cc75f',
    ) +
    path('M42 66C50 74 52 84 50 98M92 66C84 74 82 86 84 100') +
    [
      [34, 86],
      [72, 66],
      [92, 88],
    ]
      .map(([x, y]) =>
        group(
          `translate(${x} ${y})`,
          path('M-8 0V-9H7L11-13L14-8L9-5V0H5V-3H-4V0Z', '#fff') +
            plain(ellipse(-1, -6, 3, 2, INK)),
        ),
      )
      .join(''),
  kubo: () =>
    land() +
    rect(28, 58, 64, 36, '#e9bd77') +
    path('M18 60C28 36 44 26 60 22C78 26 92 36 102 60Z', '#c98d4a') +
    path('M36 54L46 38M54 54L58 32M72 54L68 36M88 54L80 42') +
    rect(36, 64, 30, 16, '#5a3a35') +
    rect(32, 79, 38, 6, '#fff3dc', 2) +
    ellipse(44, 75, 4, 5, '#fff') +
    ellipse(56, 75, 4, 5, '#e8685a') +
    rect(74, 66, 13, 28, '#7a4a3a') +
    bush(18, 98, 0.7) +
    bush(104, 99, 0.7),
  alapad: () =>
    sea() +
    path('M10 94C14 58 20 36 34 28C42 22 50 34 54 50L60 92Z', '#c9a27a') +
    path('M62 94C62 66 74 26 86 20C100 26 106 64 110 94Z', '#b98d68') +
    path('M22 60L40 52M18 76L46 68M74 58L98 52M70 76L102 70') +
    bush(32, 32, 0.7) +
    bush(88, 24, 0.7) +
    path('M50 104L62 88H68L78 104Z', '#8d8790') +
    path('M66 91V94M64 98V102', 'none', 'stroke="#fff"'),
  stonehouse: () =>
    land() +
    path('M22 96V60H98V96Z', '#d9d3c7') +
    path('M28 70h9M46 66h10M80 68h10M26 84h8M84 86h9M44 88h7M66 90h8') +
    path('M12 64C20 44 32 26 42 20H78C90 28 100 44 108 64C78 70 42 70 12 64Z', '#c79a55') +
    path('M30 60L46 26M46 63L54 24M62 64V22M78 63L70 24M92 60L78 28') +
    path('M53 96V76H67V96Z', '#6b4a3c') +
    rect(32, 74, 12, 12, '#6b4a3c') +
    rect(76, 74, 12, 12, '#6b4a3c') +
    bush(16, 100, 0.7) +
    bush(104, 100, 0.65),
  cave: () =>
    cave(
      '#ffe28a',
      rect(52, 80, 16, 14, '#fff3dc') +
        path('M49 81L60 72L71 81Z', '#b5523f') +
        path('M60 72V64M57 67H63'),
    ),
  torongan: () =>
    sea() +
    path('M8 96C6 58 20 26 56 22C96 18 114 60 112 96Z', '#a99a8a') +
    path('M34 100C34 72 46 54 62 54S90 74 90 100Z', '#4a3440') +
    path('M36 98C50 92 76 92 88 98C82 106 42 106 36 98Z', '#74c6cf') +
    path('M44 94C52 100 72 100 80 94C74 92 50 92 44 94Z', '#b5743f') +
    path('M62 94V74L76 90Z', '#fff3dc') +
    bush(34, 32, 0.8) +
    bush(84, 34, 0.8, '#a9c766') +
    path('M20 66l8-6M98 70l-8-8'),
  capisaan: () =>
    cave(
      '#bfe9ea',
      path('M34 96C44 88 78 88 88 96Z', '#5fb9c6') +
        path('M44 94L48 78L52 94M68 94L73 74L78 94', '#f3e4c8'),
    ),
  aglipay: () =>
    cave('#e8d6a8', path('M57 95V80M65 95V80M57 80H65', 'none') + ellipse(61, 74, 5, 5, '#ffe28a')),
  brick: () => church('#cf7f5c', '#a9533c', 'square'),
  basilica: () => church('#fff3dc', '#d9786a', 'square', true),
  tumauini: () => church('#c96f4e', '#8d4433', 'round'),
  alicia: () => church('#d98f66', '#7f8f5b', 'round'),
  dupax: () => church('#d9a07c', '#8a5a44', 'square'),
  dominic: () => church('#f7e7c4', '#5f93a8', 'square'),
  ruins: () =>
    land() +
    path('M12 96V62L20 66L26 52L34 58L40 40L50 52L58 46L62 96Z', '#c98a68') +
    path('M22 96V82a5 5 0 0 1 10 0V96ZM42 96V78a6 6 0 0 1 12 0V96Z', '#5a3a35') +
    path('M70 96V22L78 28L84 18L92 26L98 20V96Z', '#b97858') +
    path('M70 46H98M70 70H98') +
    path('M79 44V36a5 5 0 0 1 10 0V44ZM79 66V58a5 5 0 0 1 10 0V66Z', '#5a3a35') +
    bush(40, 44, 0.5) +
    bush(94, 24, 0.45) +
    bush(66, 99, 0.8) +
    bush(14, 100, 0.6),
  calvary: () =>
    land() +
    path('M8 98C18 66 42 50 60 52S104 70 112 98Z', '#9cc75f') +
    path('M56 60V14H64V60ZM44 26H76V34H44Z', '#fff3dc') +
    path('M26 78V48H32V78ZM18 56H40V62H18Z', '#e9d2a4') +
    path('M88 78V48H94V78ZM80 56H102V62H80Z', '#e9d2a4') +
    path(
      'M60 98C52 88 70 82 60 72C56 68 58 64 60 62',
      'none',
      'stroke-width="3" stroke-dasharray="1 6"',
    ) +
    bush(22, 98, 0.7) +
    bush(100, 98, 0.7),
  lakay: () =>
    sea() +
    path('M22 98C20 74 28 54 38 34C44 24 54 34 54 46C62 62 62 82 62 98Z', '#a08b7c') +
    path('M70 98C70 82 74 70 82 60C90 56 96 68 96 78C100 86 100 92 100 98Z', '#b7a08c') +
    path('M34 54l10 4M32 70l12 4M80 74l8 2M38 86l12 2') +
    bush(44, 38, 0.5) +
    path(
      'M14 100C22 94 30 102 38 98C46 94 56 102 66 98C76 94 88 102 106 98C98 112 24 112 14 100Z',
      '#74c6cf',
    ) +
    path('M94 30q5-7 10 0q5-7 10 0M74 20q4-6 8 0q4-6 8 0'),
  bell: () =>
    land() +
    rect(20, 28, 8, 68, '#9a6a4a') +
    rect(92, 28, 8, 68, '#9a6a4a') +
    rect(12, 22, 96, 10, '#b98150', 3) +
    path('M8 24L60 4L112 24Z', '#c98d4a') +
    path('M60 32V40') +
    path(
      'M32 84C40 78 40 66 42 54C44 42 52 38 60 38S76 42 78 54C80 66 80 78 88 84C80 92 40 92 32 84Z',
      '#e0ab4a',
    ) +
    path('M42 60H78M37 78H83') +
    ellipse(60, 92, 6, 6, '#8a5a44') +
    plain(path('M50 48C48 56 48 66 46 74', 'none', 'stroke="#fff3" stroke-width="4"')),
  island: () =>
    sea() +
    path('M14 96C22 82 44 78 60 80S100 82 106 96C86 104 32 104 14 96Z', '#f7e2ae') +
    path('M28 88C32 58 48 44 60 46C78 42 88 64 94 88C74 94 46 94 28 88Z', '#8dbb55') +
    path('M60 46C56 60 58 72 62 88') +
    palm(28, 94, 0.95) +
    palm(92, 95, 0.8),
  cove: () =>
    sea() +
    path('M12 96C10 62 18 24 32 18C44 24 48 60 48 96Z', '#8b9079') +
    path('M72 96C70 60 82 30 94 26C106 36 110 70 108 96Z', '#9aa088') +
    path('M26 40l8 14M92 46l-6 14') +
    bush(32, 26, 0.8) +
    bush(94, 34, 0.75) +
    path('M40 98C48 106 72 106 80 98Z', '#e8685a') +
    path('M34 100H86') +
    path('M60 98V62L78 92H60ZM57 92L46 92L57 70Z', '#fff'),
  tunnel: () =>
    land() +
    path('M8 96C10 62 30 40 60 40S110 62 112 96Z', '#8dbb55') +
    path('M30 96V74C30 54 90 54 90 74V96Z', '#cfc4b2') +
    path('M40 96V78C40 64 80 64 80 78V96Z', '#3d2a30') +
    path('M30 80H40M80 80H90M60 58V67M42 62L47 71M78 62L73 71') +
    plain(ellipse(60, 84, 8, 10, '#ffcf6b88') + ellipse(60, 82, 3, 4, '#ffe28a')) +
    bush(26, 50, 0.8, '#a9c766') +
    bush(92, 52, 0.8) +
    bush(60, 42, 0.7),
  dam: () =>
    path('M8 80C20 46 34 34 46 44C58 28 74 26 86 44C100 46 108 62 112 80Z', '#8dbb55') +
    path('M8 58H112V74H8Z', '#74c6cf') +
    path('M10 70H110L104 98H16Z', '#d9d3c7') +
    [26, 48, 70, 92]
      .map(
        (x) =>
          path(`M${x - 7} 74H${x + 7}L${x + 8} 98H${x - 8}Z`, '#8edbe0') +
          path(`M${x} 78V94`, 'none', 'stroke="#fff" stroke-width="4"'),
      )
      .join('') +
    rect(8, 66, 104, 8, '#f3ede0', 2) +
    path('M8 100C20 92 100 92 112 100S86 114 60 114S4 110 8 100Z', '#5fb9c6'),
  shrine: () =>
    land() +
    path('M10 98C22 72 40 62 60 62S100 74 110 98Z', '#9cc75f') +
    path('M50 98C46 86 72 84 58 72H64C80 84 56 88 72 98Z', '#f3e4c8') +
    rect(46, 56, 28, 14, '#d9d3c7', 2) +
    path('M52 57C50 40 54 32 60 30C66 32 70 40 68 57Z', '#8fbde0') +
    path('M56 57C55 46 57 40 60 38C63 40 65 46 64 57Z', '#fff') +
    ellipse(60, 25, 7, 8, '#f0c9a0') +
    path('M52 28C50 12 70 12 68 28C66 20 54 20 52 28Z', '#8fbde0') +
    pine(22, 96, 0.65, '#8dbb55') +
    pine(100, 96, 0.65, '#8dbb55'),
  aguinaldo: () =>
    land() +
    rect(30, 84, 60, 12, '#d9d3c7', 2) +
    rect(40, 70, 40, 15, '#f3ede0', 2) +
    path('M54 70L56 22L60 14L64 22L66 70Z', '#fff3dc') +
    path('M64 22C78 16 84 26 96 20V44C84 50 78 40 65 46Z', '#e8685a') +
    path('M64 22C78 16 84 26 96 20V32C84 38 78 28 65 34Z', '#5f86b8') +
    path('M64 22L78 32L65 46Z', '#fff') +
    bush(20, 99, 0.8) +
    bush(102, 99, 0.75, '#a9c766'),
  bonsai: () =>
    land('#c98f63', '#a9704e') +
    path(
      'M54 98C58 84 44 76 50 62C54 54 64 54 62 44L68 46C72 58 60 62 58 70C56 78 70 82 68 98Z',
      '#a3704c',
    ) +
    path('M52 68L34 58M62 60L84 54', 'none', 'stroke-width="6"') +
    bush(32, 58, 1.1) +
    bush(62, 42, 1.4, '#a9c766') +
    bush(88, 54, 1.05) +
    path('M16 98C18 90 28 90 30 98ZM92 99C94 92 104 92 106 99Z', '#b9aa98'),
  pass: () =>
    path('M4 96L30 40L46 62L66 26L92 62L100 52L116 96Z', '#8ea36a') +
    path('M30 40L26 60L34 72M66 26L60 48L70 62') +
    land() +
    path('M52 94L55 48L60 40L65 48L68 94Z', '#fff3dc') +
    rect(44, 88, 32, 10, '#d9d3c7', 2) +
    rect(54, 64, 12, 9, '#c98d4a') +
    pine(24, 98, 0.8, '#7aa84e') +
    pine(98, 98, 0.8, '#7aa84e'),
  salt: () =>
    land() +
    path(
      'M12 96C14 82 24 78 30 76C32 62 44 60 48 52C54 38 72 40 76 54C88 58 90 70 94 76C104 80 108 88 108 96C80 104 40 104 12 96Z',
      '#fffdf6',
    ) +
    path('M30 76C44 70 52 80 62 74S84 70 94 76M48 52C56 58 66 50 76 54') +
    path(
      'M58 48C56 62 64 66 60 78C56 90 66 92 64 100',
      'none',
      'stroke="#74c6cf" stroke-width="7"',
    ) +
    ellipse(62, 46, 10, 4, '#74c6cf') +
    pine(18, 86, 0.7, '#8dbb55') +
    pine(104, 84, 0.6, '#8dbb55'),
  park: () =>
    land() +
    ellipse(60, 96, 36, 9, '#74c6cf') +
    path('M32 90V54H38V90ZM82 90V54H88V90ZM54 86V54H60V86Z', '#8a5a44') +
    path('M20 56C36 50 48 36 60 20C72 36 84 50 100 56C76 62 44 62 20 56Z', '#5f8f8a') +
    path('M60 20V12M60 24C54 38 48 48 42 57M60 24C66 38 72 48 78 57') +
    rect(28, 86, 64, 7, '#d9d3c7', 2) +
    pine(16, 98, 0.7) +
    pine(104, 98, 0.7),
  peak: () =>
    land() +
    path('M6 97L34 50L44 60L62 18L84 58L92 50L114 97C80 106 40 106 6 97Z', '#a7a262') +
    path('M62 18L56 44L66 58L60 76M34 50L30 68L38 80M92 50L90 68') +
    path(
      'M12 78C20 70 30 72 34 78C44 72 54 76 54 84C40 88 20 88 12 84ZM68 74C76 66 86 68 90 74C100 70 110 74 110 82C96 86 78 86 68 82Z',
      '#fff',
    ) +
    pine(26, 102, 0.55, '#7aa84e') +
    pine(90, 102, 0.55, '#7aa84e'),
  rapids: () =>
    path(
      'M6 96C4 60 12 30 26 24C40 30 44 66 42 96ZM78 96C76 62 84 26 98 22C112 34 116 66 114 96Z',
      '#d6c6ac',
    ) +
    path('M12 52L38 48M10 70L41 66M82 50L110 46M80 70L113 66') +
    bush(26, 30, 0.9) +
    bush(98, 28, 0.9, '#a9c766') +
    path('M8 100C20 88 44 92 50 60H70C76 92 100 88 112 100S86 114 60 114S4 110 8 100Z', '#5fb9c6') +
    path(
      'M58 66C58 80 50 88 40 94M66 72C66 84 74 90 84 94',
      'none',
      'stroke="#fff" stroke-width="4"',
    ) +
    path('M42 98C50 106 74 106 82 98C70 100 54 100 42 98Z', '#b5743f') +
    ellipse(58, 92, 4, 4.5, '#f0c9a0') +
    path('M68 84L76 106'),
  siitan: () =>
    sea() +
    path('M20 96C18 74 26 44 44 34L102 24C108 40 104 74 96 96Z', '#cdb898') +
    path('M44 34C52 54 50 76 46 96M50 52L104 42M52 68L102 60M50 84L98 78') +
    bush(70, 32, 0.9) +
    bush(94, 28, 0.7, '#a9c766') +
    path('M10 101C16 108 38 108 44 101Z', '#b5743f') +
    ellipse(27, 96, 3.5, 4, '#f0c9a0'),
  falls: () => falls(),
  falls2: () => falls('#a48f7a'),
  falls3: () => falls('#8a9a86'),
  terraces: () =>
    path('M4 98L30 34L48 50L70 20L116 98Z', '#6f9a4c') +
    [
      'M12 98C14 84 32 78 60 82S106 84 110 98Z',
      'M24 84C28 72 44 68 62 70S92 72 98 84Z',
      'M34 70C40 60 52 56 64 58S80 60 86 70Z',
    ]
      .map((d, i) => path(d, ['#a9cf62', '#c5dd7a', '#a9cf62'][i]))
      .join('') +
    path('M20 92C40 86 80 86 102 92M34 78C50 74 74 74 88 78') +
    group(
      'translate(78 74)scale(.26)',
      path('M-4 0V30H70V0Z', '#c98d4a') + path('M-20 4L33-50L86 4Z', '#8a5a44'),
    ),
  volcano: () =>
    land() +
    path('M8 97C32 84 46 54 52 30H68C74 54 88 84 112 97C80 106 40 106 8 97Z', '#8f8fa8') +
    path('M52 30H68C70 40 72 48 76 56L68 50L62 60L56 50L46 54C50 46 51 38 52 30Z', '#e8685a') +
    path('M54 28C40 26 42 12 54 14C56 2 74 4 74 14C86 14 84 28 70 26Z', '#fff') +
    bush(24, 101, 0.7) +
    bush(96, 101, 0.7),
  choc: () =>
    land('#8dbb55') +
    [
      [34, 66, 22],
      [86, 64, 22],
      [60, 58, 27],
      [22, 84, 16],
      [98, 84, 16],
      [48, 82, 19],
      [76, 84, 19],
    ]
      .map(([x, y, r]) =>
        path(
          `M${x - r} ${y + 14}C${x - r * 0.7} ${y - r * 0.9} ${x + r * 0.7} ${y - r * 0.9} ${x + r} ${y + 14}Z`,
          '#b98150',
        ),
      )
      .join('') +
    bush(34, 102, 0.55) +
    bush(62, 104, 0.6) +
    bush(90, 102, 0.5),
  cross: () =>
    land() +
    path('M20 94V56H100V94Z', '#fff3dc') +
    path('M12 58L60 26L108 58Z', '#c96f4e') +
    path('M30 94V72a30 26 0 0 1 60 0V94Z', '#7a4a3a') +
    path('M56 92V52H64V92ZM46 62H74V70H46Z', '#e0ab4a') +
    path('M60 26V14M55 19H65'),
  bridge: () =>
    sea() +
    path('M22 92V66M42 92V62M78 92V62M98 92V66', 'none', 'stroke-width="7"') +
    path('M4 64H116V71H4Z', '#e9d2a4') +
    path('M30 64C36 28 84 28 90 64', 'none', 'stroke="#e8685a" stroke-width="7"') +
    path('M42 64V46M54 64V39M66 64V39M78 64V46') +
    path('M4 100q8-6 14 0t14 0', 'none', 'stroke="#fff"'),
  surf: () =>
    sea() +
    path('M14 96C22 84 98 84 106 96C86 104 34 104 14 96Z', '#f7e2ae') +
    palm(40, 94, 1.5) +
    palm(66, 94, 1.05) +
    group(
      'rotate(12 92 70)',
      ellipse(92, 70, 8, 28, '#e8685a') + path('M92 43V97', 'none', 'stroke="#fff"'),
    ),
  sunken: () =>
    sea() +
    path('M52 90V22H68V90ZM32 38H88V54H32Z', '#fff3dc') +
    path('M34 98C40 82 80 82 86 98Z', '#a99a8a') +
    path('M20 104q8-7 16 0t16 0t16 0t16 0', 'none', 'stroke="#fff"'),
  vinta: () =>
    sea() +
    path('M56 88V12', 'none', 'stroke-width="4"') +
    path('M56 14L102 80H56Z', '#f0ac4b') +
    path('M56 14L68 31V80H56Z', '#e8685a') +
    path('M68 31L80 48V80H68Z', '#fff') +
    path('M80 48L91 64V80H80Z', '#5f93a8') +
    path('M56 24L26 78H56Z', '#8dbb55') +
    path('M56 24L46 42V78H56Z', '#f0ac4b') +
    path('M12 84C30 90 90 90 110 82C100 102 28 102 12 84Z', '#b5743f'),
  vigan: () =>
    land() +
    rect(18, 46, 84, 50, '#f3dfb8') +
    path('M10 48L26 24H94L110 48Z', '#b5523f') +
    rect(18, 66, 84, 5, '#8a5a44') +
    [26, 45, 64, 83].map((x) => rect(x, 51, 12, 13, '#fff')).join('') +
    path('M26 96V82a6 6 0 0 1 12 0V96ZM82 96V82a6 6 0 0 1 12 0V96Z', '#7a4a3a') +
    rect(46, 78, 28, 14, '#8a5a44', 3) +
    path('M46 78L42 70H78L74 78Z', '#c98d4a') +
    ellipse(50, 96, 7, 7, '#fff3dc') +
    ellipse(70, 96, 7, 7, '#fff3dc'),
  bangka: () =>
    path('M10 78C34 90 84 90 112 74C108 96 96 102 60 102S16 98 10 78Z', '#e8685a') +
    path('M16 86C40 95 82 95 107 84', 'none', 'stroke="#fff3dc" stroke-width="4"') +
    path('M58 86V18', 'none', 'stroke-width="4"') +
    path('M60 20C84 34 92 54 92 74H60Z', '#fff3dc') +
    path('M55 28C42 44 34 58 32 72H55Z', '#f0ac4b') +
    path('M22 74L10 104M100 72L112 102', 'none', 'stroke-width="3.500"') +
    path('M2 105H32M94 103H120', 'none', 'stroke-width="4.500"'),
  butanding: () =>
    path(
      'M60 8C78 14 84 38 82 60C80 80 70 92 64 102L82 114L60 110L38 114L56 102C50 92 40 80 38 60C36 38 42 14 60 8Z',
      '#5f93a8',
    ) +
    path('M39 48L16 66L40 66ZM81 48L104 66L80 66Z', '#5f93a8') +
    plain(
      [
        [52, 30],
        [68, 30],
        [60, 42],
        [50, 52],
        [70, 52],
        [60, 62],
        [53, 72],
        [67, 72],
        [60, 84],
      ]
        .map(([x, y]) => ellipse(x, y, 2.6, 2.6, '#eafafa'))
        .join(''),
    ),
  crag: () =>
    path('M14 108C18 84 28 66 34 44L42 20L50 48L58 62L68 34L80 66L88 60L106 108Z', '#b3a468') +
    path('M42 20L38 60L44 90M68 34L64 72L70 96M88 60L86 88'),
} satisfies Record<string, () => string>;

/** The name of a landmark drawing. A misspelled name is an error before the site even runs. */
export type LandmarkArt = keyof typeof LANDMARKS;
