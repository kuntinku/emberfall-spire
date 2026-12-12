// All artwork for EMBERFALL SPIRE is hand-built inline SVG: the cathedral
// scene, a distinct silhouette per enemy type, the Ashwarden hero, and the
// icon set used on cards, relics, intents and map nodes. No image files,
// no network — everything is drawn from these builder functions.

const ICON_PATHS = {
  sword: 'M4 20 L16 4 L20 4 L20 8 L8 20 Z M3 17 L7 21 L5 23 L1 19 Z',
  shield: 'M12 2 L20 5 V12 C20 17 16 20 12 22 C8 20 4 17 4 12 V5 Z',
  flame: 'M12 2 C14 7 19 9 19 14 A7 7 0 1 1 5 14 C5 10 8 8 9 5 C10 8 11 9 12 9 C11 6 11 4 12 2 Z',
  fangs: 'M4 4 L8 4 L6 14 Z M16 4 L20 4 L18 14 Z M9 18 L12 12 L15 18 L12 21 Z',
  ram: 'M5 12 A7 7 0 1 1 19 12 A7 7 0 1 1 5 12 M9 12 A3 3 0 1 0 15 12 A3 3 0 1 0 9 12',
  lantern: 'M9 3 H15 V6 H9 Z M7 7 H17 L18 19 H6 Z M10 10 H14 V16 H10 Z',
  dart: 'M3 21 L14 10 L12 4 L18 6 L20 12 L14 10 Z M14 10 L21 3 L18 12 Z',
  boot: 'M7 3 H13 V13 L20 16 V20 H7 Z',
  wall: 'M3 6 H21 V20 H3 Z M3 11 H21 M3 16 H21 M9 6 V11 M15 11 V16 M9 16 V20',
  spark: 'M12 2 L14 9 L21 7 L15 12 L19 18 L13 15 L12 22 L10 15 L4 18 L8 12 L3 7 L10 9 Z',
  wire: 'M3 18 C8 8 16 20 21 6 M5 21 L8 15 M16 15 L19 9',
  hammer: 'M13 3 H21 V9 H13 Z M11 8 L14 8 L12 21 H9 Z',
  wind: 'M3 9 H15 A3 3 0 1 0 12 6 M3 14 H19 A3 3 0 1 1 16 17 M3 19 H11',
  bell: 'M12 3 A6 6 0 0 1 18 9 C18 14 20 16 21 18 H3 C4 16 6 14 6 9 A6 6 0 0 1 12 3 M10 20 A2 2 0 0 0 14 20 Z',
  fortress: 'M4 21 V8 H7 V5 H10 V8 H14 V5 H17 V8 H20 V21 Z M10 21 V15 A2 2 0 0 1 14 15 V21 Z',
  muscle: 'M7 21 C4 16 5 9 9 7 C10 4 14 3 16 5 C19 7 18 11 15 12 C17 15 16 19 13 21 Z',
  feather: 'M20 3 C12 4 5 10 4 19 L3 21 L5 20 C14 19 20 12 20 3 M6 18 C9 13 13 9 18 6',
  moon: 'M20 15 A9 9 0 1 1 9 4 A7 7 0 0 0 20 15 Z',
  vial: 'M10 3 H14 V7 L17 11 V20 A2 2 0 0 1 15 22 H9 A2 2 0 0 1 7 20 V11 L10 7 Z',
  leaf: 'M20 4 C11 4 5 9 4 18 C13 19 19 13 20 4 M5 19 C8 14 12 10 17 7',
  offering: 'M5 12 H19 L17 20 H7 Z M12 3 C13 6 16 7 16 10 H8 C8 7 11 6 12 3',
  thorns: 'M12 22 V8 M12 12 L6 6 M12 10 L18 4 M6 6 L4 10 M18 4 L20 8',
  rapier: 'M5 19 L17 7 L21 3 L20 8 L9 19 Z M4 16 L8 20 L6 22 L2 18 Z',
  wound: 'M12 3 L14 9 L20 8 L15 12 L18 18 L12 15 L6 18 L9 12 L4 8 L10 9 Z',
  cards: 'M6 4 H16 V20 H6 Z M9 2 H19 V16 H17 V6 H9 Z',
  cloak: 'M12 3 C8 6 6 12 5 21 H19 C18 12 16 6 12 3 M12 8 V18',
  skull: 'M12 3 A8 8 0 0 1 20 11 C20 15 18 17 16 18 V21 H8 V18 C6 17 4 15 4 11 A8 8 0 0 1 12 3 M9 12 A1.6 1.6 0 1 0 9 12.1 M15 12 A1.6 1.6 0 1 0 15 12.1',
  cyclone: 'M12 3 A9 9 0 1 1 3 12 A7 7 0 1 0 12 5 A4.5 4.5 0 1 1 7.5 12 A2.5 2.5 0 1 0 12 9.5',
  inferno: 'M12 2 C15 7 21 9 21 15 A9 9 0 1 1 3 15 C3 10 7 8 8 4 C9 7 10 8 11 8 C10 5 11 3 12 2 Z',
  greatbell: 'M12 2 A7 7 0 0 1 19 9 C19 15 21 17 22 19 H2 C3 17 5 15 5 9 A7 7 0 0 1 12 2 M9 21 A3 3 0 0 0 15 21 Z',
  demon: 'M5 3 L9 8 M19 3 L15 8 M12 7 A7 7 0 0 1 19 14 C19 19 16 22 12 22 C8 22 5 19 5 14 A7 7 0 0 1 12 7 M9 14 h.1 M15 14 h.1',
  gate: 'M4 21 V6 A8 6 0 0 1 20 6 V21 M8 21 V10 M12 21 V8 M16 21 V10',
  bolt: 'M13 2 L5 13 H11 L9 22 L19 10 H13 Z',
  heart: 'M12 21 C5 16 3 12 3 8 A5 5 0 0 1 12 6 A5 5 0 0 1 21 8 C21 12 19 16 12 21 Z',
  ghost: 'M12 3 A7 7 0 0 1 19 10 V21 L15.5 18 L12 21 L8.5 18 L5 21 V10 A7 7 0 0 1 12 3 M9.5 11 h.1 M14.5 11 h.1',
  echo: 'M8 5 A8 8 0 1 0 8 19 M12 8 A5 5 0 1 0 12 16 M16 10 A2.5 2.5 0 1 0 16 14',
  cannon: 'M4 10 L18 5 L20 10 L7 15 Z M8 16 A3.5 3.5 0 1 0 8 16.1 M17 17 A2.5 2.5 0 1 0 17 17.1',
  phoenix: 'M12 21 C8 17 4 15 3 9 C6 11 8 11 9 10 C8 7 9 4 12 2 C15 4 16 7 15 10 C16 11 18 11 21 9 C20 15 16 17 12 21 Z',
  storm: 'M7 18 A5 5 0 1 1 9 8 A6 6 0 0 1 20 12 L13 13 L15 17 L10 22 L11 18 Z',
  ring: 'M12 9 A6 6 0 1 0 12 21 A6 6 0 1 0 12 9 M9 8 L12 3 L15 8 Z',
  bark: 'M8 3 H16 L18 21 H6 Z M11 6 V18 M14 6 V15',
  stone: 'M5 18 L8 7 L15 4 L20 10 L18 18 Z',
  coins: 'M9 9 A6 6 0 1 0 9 21 A6 6 0 1 0 9 9 M16 4 A6 6 0 0 1 21 10',
  key: 'M14 4 A6 6 0 1 0 14 16 A6 6 0 1 0 14 4 M11 9 L3 17 M6 14 L9 17 M4 16 L6 19',
  crown: 'M3 18 L4 8 L9 13 L12 5 L15 13 L20 8 L21 18 Z M4 21 H20 V18 H4 Z',
  sac: 'M12 3 C16 8 19 12 19 16 A7 7 0 1 1 5 16 C5 12 8 8 12 3 Z',
  hourglass: 'M6 3 H18 M6 21 H18 M7 3 C7 9 17 9 17 3 M7 21 C7 15 17 15 17 21',
  drum: 'M4 8 A8 3 0 0 0 20 8 A8 3 0 0 0 4 8 M4 8 V16 A8 3 0 0 0 20 16 V8 M6 3 L11 7 M18 3 L13 7',
  pearl: 'M12 6 A6 6 0 1 0 12 18 A6 6 0 1 0 12 6 M4 19 C8 22 16 22 20 19 L17 14 M7 14 L4 19',
  candle: 'M10 10 H14 V21 H10 Z M12 3 C13.5 5 14 7 12 9 C10 7 10.5 5 12 3',
  core: 'M12 4 A8 8 0 1 0 12 20 A8 8 0 1 0 12 4 M12 9 A3 3 0 1 0 12 15 A3 3 0 1 0 12 9',
  campfire: 'M12 3 C14 7 17 8 17 12 A5 5 0 1 1 7 12 C7 9 9 8 10 6 C11 8 11 8 12 8 C11 6 11 4 12 3 M4 21 L20 16 M4 16 L20 21',
  question: 'M9 8 A3.5 3.5 0 1 1 12 12 V15 M12 19 h.1',
  dice: 'M5 4 H19 A1 1 0 0 1 20 5 V19 A1 1 0 0 1 19 20 H5 A1 1 0 0 1 4 19 V5 A1 1 0 0 1 5 4 M8.5 8.5 h.1 M15.5 8.5 h.1 M12 12 h.1 M8.5 15.5 h.1 M15.5 15.5 h.1',
  eye: 'M2 12 C6 5 18 5 22 12 C18 19 6 19 2 12 M12 9 A3 3 0 1 0 12 15 A3 3 0 1 0 12 9',
  star: 'M12 3 L14.5 9 L21 9.5 L16 13.5 L17.5 20 L12 16.5 L6.5 20 L8 13.5 L3 9.5 L9.5 9 Z',
};

/** One bold icon as inline SVG. Stroked paths get round caps for chunkiness. */
export function iconSvg(name, size = 20, color = 'currentColor') {
  const path = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">`
    + `<path d="${path}" fill="${color}" stroke="${color}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

// ------------------------------------------------------------ scene backdrop

/**
 * The cathedral interior behind combat: a tall arched moon window, stone
 * pillars, hanging banners, glowing braziers and a perspective tile floor
 * with a crimson rug. Drawn once per combat render as a full-bleed SVG.
 */
export function sceneBackdropSvg(act = 1) {
  const banner = ['#7a2e4a', '#2e5a6e', '#5a2e7a'][act - 1] || '#7a2e4a';
  const sky = ['#2b2350', '#173a4a', '#3a1e3e'][act - 1] || '#2b2350';
  let tiles = '';
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 145;
    tiles += `<path d="M${x} 720 L${x + 260} 470" stroke="#00000033" stroke-width="3"/>`;
  }
  for (let i = 0; i < 4; i++) {
    const y = 500 + i * 58;
    tiles += `<path d="M0 ${y} H1280" stroke="#0000002b" stroke-width="3"/>`;
  }
  let stars = '';
  const starSpots = [[520, 90], [590, 150], [700, 80], [760, 170], [640, 210], [560, 250], [730, 260], [660, 120]];
  for (const [x, y] of starSpots) stars += `<circle cx="${x}" cy="${y}" r="3" fill="#ffe9b8" opacity="0.85"/>`;
  const pillar = (x) => `
    <g>
      <rect x="${x}" y="60" width="72" height="430" rx="8" fill="#3d3358"/>
      <rect x="${x + 8}" y="60" width="14" height="430" fill="#55497a"/>
      <rect x="${x - 8}" y="44" width="88" height="26" rx="6" fill="#4c3f6e"/>
      <rect x="${x - 8}" y="470" width="88" height="26" rx="6" fill="#4c3f6e"/>
    </g>`;
  const hangingBanner = (x) => `
    <g>
      <path d="M${x} 30 h64 v150 l-32 -26 l-32 26 Z" fill="${banner}"/>
      <path d="M${x} 30 h64 v14 h-64 Z" fill="#e8b34b"/>
      <circle cx="${x + 32}" cy="92" r="17" fill="none" stroke="#ffd97a" stroke-width="4"/>
      <path d="M${x + 32} 78 c6 8 9 12 9 17 a9 9 0 1 1 -18 0 c0 -5 3 -9 9 -17" fill="#ffb35c"/>
    </g>`;
  const brazier = (x) => `
    <g>
      <ellipse cx="${x}" cy="452" rx="86" ry="40" fill="#ff9a3a" opacity="0.20"/>
      <path d="M${x - 34} 448 h68 l-12 26 h-44 Z" fill="#2e2645"/>
      <rect x="${x - 5}" y="474" width="10" height="34" fill="#2e2645"/>
      <path d="M${x} 398 c14 18 22 27 22 40 a22 20 0 1 1 -44 0 c0 -13 8 -22 22 -40" fill="#ff8a3a"/>
      <path d="M${x} 420 c8 10 12 15 12 22 a12 11 0 1 1 -24 0 c0 -7 4 -12 12 -22" fill="#ffd97a"/>
    </g>`;
  return `<svg class="scene-backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#463a68"/><stop offset="0.55" stop-color="#332a52"/><stop offset="1" stop-color="#241d40"/>
      </linearGradient>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${sky}"/><stop offset="1" stop-color="#6e4a8c"/>
      </linearGradient>
      <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a3d66"/><stop offset="1" stop-color="#2c2347"/>
      </linearGradient>
      <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#fff3c4" stop-opacity="0.9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#wallGrad)"/>
    <path d="M470 470 V190 A170 170 0 0 1 810 190 V470 Z" fill="url(#skyGrad)" stroke="#5d4c86" stroke-width="14"/>
    <circle cx="640" cy="205" r="150" fill="url(#moonGlow)"/>
    <circle cx="640" cy="200" r="62" fill="#ffedb8"/>
    <circle cx="618" cy="182" r="12" fill="#ecd9a0"/><circle cx="662" cy="222" r="9" fill="#ecd9a0"/>
    ${stars}
    <path d="M640 40 V470 M470 300 H810" stroke="#5d4c86" stroke-width="10"/>
    <path d="M0 470 H1280 V720 H0 Z" fill="url(#floorGrad)"/>
    ${tiles}
    <path d="M430 720 L560 470 H720 L850 720 Z" fill="#7a2e4a" opacity="0.75"/>
    <path d="M470 720 L580 470 H700 L810 720 Z" fill="#8c3656" opacity="0.8"/>
    ${pillar(120)}${pillar(1088)}${pillar(330)}${pillar(878)}
    ${hangingBanner(215)}${hangingBanner(1000)}
    ${brazier(255)}${brazier(1025)}
    <ellipse cx="640" cy="690" rx="620" ry="60" fill="#000000" opacity="0.18"/>
  </svg>`;
}

// ------------------------------------------------------------------- hero art

/** The Ashwarden: teal cloak, gold-trimmed hood, lantern in one hand, ember sword in the other. */
export function heroArtSvg() {
  return `<svg class="fighter-art hero-art" viewBox="0 0 260 320" aria-label="The Ashwarden">
    <ellipse cx="130" cy="302" rx="82" ry="14" fill="#000" opacity="0.35"/>
    <path d="M130 52 C88 78 66 150 58 300 L96 300 C100 240 108 200 118 176 L124 300 L150 300 L156 176 C166 200 174 240 178 300 L202 300 C194 150 172 78 130 52 Z" fill="#1f6e6a"/>
    <path d="M130 52 C104 68 88 104 80 160 L104 168 C110 124 118 96 130 80 C142 96 150 124 156 168 L180 160 C172 104 156 68 130 52 Z" fill="#2a8c86"/>
    <path d="M96 92 A40 44 0 0 1 164 92 L158 128 C146 140 114 140 102 128 Z" fill="#173f4d"/>
    <circle cx="116" cy="108" r="5" fill="#ffd97a"/><circle cx="144" cy="108" r="5" fill="#ffd97a"/>
    <path d="M92 84 A44 48 0 0 1 168 84 L160 96 A36 38 0 0 0 100 96 Z" fill="#e8b34b"/>
    <rect x="104" y="168" width="52" height="12" rx="4" fill="#8c5a2e"/>
    <rect x="122" y="166" width="16" height="16" rx="3" fill="#ffd97a"/>
    <path d="M78 150 C58 176 46 202 44 228 L66 234 C70 210 78 190 90 172 Z" fill="#1f6e6a"/>
    <g>
      <path d="M44 228 L44 244" stroke="#e8b34b" stroke-width="5"/>
      <rect x="26" y="244" width="38" height="48" rx="8" fill="#2e2645" stroke="#e8b34b" stroke-width="4"/>
      <ellipse cx="45" cy="268" rx="26" ry="26" fill="#ffb35c" opacity="0.35"/>
      <path d="M45 254 c7 9 10 13 10 19 a10 9 0 1 1 -20 0 c0 -6 3 -10 10 -19" fill="#ffd97a"/>
    </g>
    <path d="M182 150 C204 132 220 112 228 88 L208 78 C200 100 188 118 172 132 Z" fill="#1f6e6a"/>
    <g transform="rotate(24 222 84)">
      <rect x="217" y="6" width="10" height="66" rx="4" fill="#ffe9b8"/>
      <path d="M217 6 L222 -8 L227 6 Z" fill="#fff3c4"/>
      <rect x="204" y="70" width="36" height="8" rx="3" fill="#e8b34b"/>
      <rect x="218" y="78" width="8" height="18" fill="#6e3a2e"/>
    </g>
    <circle cx="222" cy="40" r="20" fill="#ffb35c" opacity="0.30"/>
  </svg>`;
}

// ------------------------------------------------------------------ enemy art

const eyes = (x1, x2, y, color, r = 5) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;

/**
 * One distinct silhouette per enemy art key. palette = [main, accent, glow].
 * Every figure is large, front-facing and readable at contact-sheet size:
 * big shapes, contrasting accent, glowing eyes.
 */
export function enemyArtSvg(artKey, palette) {
  const [main, accent, glow] = palette;
  const shadow = '<ellipse cx="130" cy="302" rx="84" ry="14" fill="#000" opacity="0.35"/>';
  const bodies = {
    acolyte: `
      <path d="M130 66 C92 92 74 170 68 300 H192 C186 170 168 92 130 66 Z" fill="${main}"/>
      <path d="M130 66 C108 82 96 112 92 150 L168 150 C164 112 152 82 130 66 Z" fill="#00000033"/>
      <ellipse cx="130" cy="118" rx="34" ry="42" fill="#f2e4c9"/>
      ${eyes(117, 143, 112, '#2e2645', 5)}
      <path d="M114 142 Q130 132 146 142" stroke="#2e2645" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M92 70 A44 40 0 0 1 168 70 L156 84 A34 30 0 0 0 104 84 Z" fill="${accent}"/>
      <rect x="96" y="196" width="68" height="12" rx="5" fill="${accent}"/>
      <path d="M76 168 C54 190 44 214 42 238" stroke="${main}" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M184 168 C206 190 216 214 218 238" stroke="${main}" stroke-width="20" fill="none" stroke-linecap="round"/>
      <path d="M42 238 v16 M218 238 v16" stroke="${accent}" stroke-width="4"/>
      <circle cx="42" cy="268" r="17" fill="${accent}"/><circle cx="218" cy="268" r="17" fill="${accent}"/>
      <circle cx="42" cy="268" r="8" fill="${glow}"/><circle cx="218" cy="268" r="8" fill="${glow}"/>
      <path d="M42 244 c5 6 7 9 7 13 a7 6 0 1 1 -14 0 c0 -4 2 -7 7 -13" fill="#ff8a3a"/>
      <path d="M218 244 c5 6 7 9 7 13 a7 6 0 1 1 -14 0 c0 -4 2 -7 7 -13" fill="#ff8a3a"/>`,
    brute: `
      <path d="M66 78 C40 60 30 34 38 12 C56 30 74 40 92 44 Z" fill="#e8dcc4"/>
      <path d="M194 78 C220 60 230 34 222 12 C204 30 186 40 168 44 Z" fill="#e8dcc4"/>
      <path d="M130 44 C84 44 58 92 54 160 L44 268 L216 268 L206 160 C202 92 176 44 130 44 Z" fill="${main}"/>
      <path d="M44 268 H216 L226 292 H34 Z" fill="${accent}"/>
      <circle cx="130" cy="282" r="13" fill="${glow}"/>
      <path d="M70 130 H190 M62 190 H198" stroke="#00000038" stroke-width="10"/>
      ${eyes(104, 156, 104, glow, 8)}
      <path d="M96 148 L112 136 L124 150 L138 136 L152 150 L164 138" stroke="#fff3c4" stroke-width="7" fill="none" stroke-linejoin="round"/>
      <path d="M54 170 C30 196 22 228 26 256" stroke="${main}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <path d="M206 170 C230 196 238 228 234 256" stroke="${main}" stroke-width="26" fill="none" stroke-linecap="round"/>
      <circle cx="130" cy="60" r="10" fill="${accent}"/>`,
    saint: `
      <ellipse cx="130" cy="52" rx="52" ry="15" fill="none" stroke="${accent}" stroke-width="9"/>
      <path d="M84 120 C44 96 22 60 24 22 C56 44 82 76 94 108 Z" fill="${main}" opacity="0.9"/>
      <path d="M176 120 C216 96 238 60 236 22 C204 44 178 76 166 108 Z" fill="${main}" opacity="0.9"/>
      <path d="M130 84 C98 104 84 180 80 300 H180 C176 180 162 104 130 84 Z" fill="${main}"/>
      <ellipse cx="130" cy="122" rx="30" ry="38" fill="#17122b"/>
      ${eyes(118, 142, 116, glow, 5)}
      <path d="M130 168 V286 M104 196 H156" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
      <path d="M86 176 C62 200 52 230 52 256" stroke="${main}" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M174 176 C198 200 208 230 208 256" stroke="${main}" stroke-width="18" fill="none" stroke-linecap="round"/>`,
    rat: `
      <path d="M52 258 C30 240 24 214 36 196" stroke="${accent}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <ellipse cx="132" cy="226" rx="88" ry="66" fill="${main}"/>
      <circle cx="196" cy="182" r="44" fill="${main}"/>
      <circle cx="172" cy="140" r="20" fill="${main}"/><circle cx="172" cy="140" r="10" fill="${accent}"/>
      <circle cx="222" cy="146" r="17" fill="${main}"/><circle cx="222" cy="146" r="8" fill="${accent}"/>
      ${eyes(198, 226, 178, glow, 6)}
      <path d="M232 200 L252 210 L232 218 Z" fill="${accent}"/>
      <path d="M214 216 l4 14 l6 -12" stroke="#fff" stroke-width="5" fill="none"/>
      <path d="M84 282 v16 M168 282 v16" stroke="${main}" stroke-width="14" stroke-linecap="round"/>
      <path d="M70 200 C96 182 130 178 158 190" stroke="#00000030" stroke-width="12" fill="none"/>`,
    moth: `
      <path d="M118 140 C70 84 30 66 8 84 C22 140 62 178 116 182 Z" fill="${main}"/>
      <path d="M142 140 C190 84 230 66 252 84 C238 140 198 178 144 182 Z" fill="${main}"/>
      <path d="M116 196 C76 196 48 220 44 252 C78 262 106 240 120 214 Z" fill="${accent}" opacity="0.85"/>
      <path d="M144 196 C184 196 212 220 216 252 C182 262 154 240 140 214 Z" fill="${accent}" opacity="0.85"/>
      <circle cx="66" cy="128" r="17" fill="${accent}"/><circle cx="194" cy="128" r="17" fill="${accent}"/>
      <ellipse cx="130" cy="196" rx="30" ry="78" fill="#4a3a2e"/>
      <circle cx="130" cy="118" r="30" fill="#4a3a2e"/>
      ${eyes(118, 142, 114, glow, 7)}
      <path d="M116 92 C102 66 86 52 66 46 M144 92 C158 66 174 52 194 46" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="130" cy="196" r="14" fill="${glow}" opacity="0.9"/>`,
    gargoyle: `
      <path d="M88 130 C48 110 26 76 28 34 C62 58 88 92 98 124 Z" fill="${main}"/>
      <path d="M172 130 C212 110 234 76 232 34 C198 58 172 92 162 124 Z" fill="${main}"/>
      <path d="M92 66 L78 30 L108 50 Z M168 66 L182 30 L152 50 Z" fill="${accent}"/>
      <path d="M130 58 C94 58 72 96 70 150 L76 300 H184 L190 150 C188 96 166 58 130 58 Z" fill="${main}"/>
      <ellipse cx="130" cy="116" rx="38" ry="42" fill="#0000002e"/>
      ${eyes(114, 146, 110, glow, 7)}
      <path d="M104 148 L118 136 L130 150 L142 136 L156 148" stroke="#eafffa" stroke-width="6" fill="none" stroke-linejoin="round"/>
      <path d="M74 190 C48 214 40 244 44 272 M186 190 C212 214 220 244 216 272" stroke="${main}" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M44 272 l-8 18 M56 274 l-2 18 M216 272 l8 18 M204 274 l2 18" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
      <path d="M96 210 H164 M92 246 H168" stroke="#00000030" stroke-width="9"/>`,
    duelist: `
      <path d="M130 70 C96 92 82 180 78 300 H182 C178 180 164 92 130 70 Z" fill="${main}"/>
      <path d="M130 70 L112 300 H148 Z" fill="#ffffff" opacity="0.14"/>
      <ellipse cx="130" cy="114" rx="32" ry="40" fill="#f2e4c9"/>
      <path d="M98 104 H162 L158 128 H102 Z" fill="${accent}"/>
      ${eyes(117, 143, 115, '#fff', 5)}
      <path d="M84 66 A52 34 0 0 1 176 66 L182 80 H78 Z" fill="#232038"/>
      <path d="M168 60 C192 44 210 44 224 56 C206 66 188 68 172 70 Z" fill="${accent}"/>
      <rect x="98" y="196" width="64" height="11" rx="5" fill="${accent}"/>
      <path d="M176 170 C202 152 218 130 224 104" stroke="${main}" stroke-width="18" fill="none" stroke-linecap="round"/>
      <path d="M224 104 L252 40" stroke="#e8ecf5" stroke-width="7" stroke-linecap="round"/>
      <circle cx="222" cy="108" r="8" fill="${accent}"/>
      <path d="M84 170 C60 196 52 228 54 254" stroke="${main}" stroke-width="18" fill="none" stroke-linecap="round"/>`,
    knight: `
      <path d="M130 40 C96 40 76 70 76 112 L84 300 H176 L184 112 C184 70 164 40 130 40 Z" fill="${main}"/>
      <path d="M130 40 C150 14 178 6 204 14 C188 32 164 44 140 48 Z" fill="${accent}"/>
      <rect x="92" y="92" width="76" height="16" rx="7" fill="#17122b"/>
      ${eyes(112, 148, 100, glow, 6)}
      <path d="M130 40 V150" stroke="${accent}" stroke-width="7"/>
      <path d="M92 176 H168 L160 252 H100 Z" fill="#00000030"/>
      <path d="M130 188 c10 13 15 20 15 28 a15 14 0 1 1 -30 0 c0 -8 5 -15 15 -28" fill="${accent}"/>
      <path d="M80 160 C52 186 42 220 46 252" stroke="${main}" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M180 160 C208 140 222 114 226 84" stroke="${main}" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M226 84 L238 14" stroke="#ffe9b8" stroke-width="10" stroke-linecap="round"/>
      <path d="M226 84 L238 14" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`,
    wraith: `
      <path d="M130 56 C94 56 70 92 70 140 L66 296 L92 272 L112 298 L130 274 L150 298 L168 272 L194 296 L190 140 C190 92 166 56 130 56 Z" fill="${main}" opacity="0.92"/>
      <ellipse cx="130" cy="118" rx="34" ry="42" fill="#101a30"/>
      ${eyes(116, 144, 112, glow, 6)}
      <ellipse cx="130" cy="146" rx="10" ry="15" fill="#101a30" stroke="${glow}" stroke-width="3"/>
      <path d="M74 176 C48 196 38 224 40 248 M186 176 C212 196 222 224 220 248" stroke="${main}" stroke-width="17" fill="none" stroke-linecap="round" opacity="0.9"/>
      <path d="M96 210 Q130 228 164 210" stroke="${accent}" stroke-width="6" fill="none"/>`,
    hag: `
      <path d="M130 92 C92 110 76 190 72 300 H188 C184 190 168 110 130 92 Z" fill="${main}"/>
      <path d="M84 96 L130 16 L176 96 L196 108 H64 Z" fill="#2e4023"/>
      <ellipse cx="130" cy="130" rx="34" ry="38" fill="#c9d9a8"/>
      ${eyes(117, 143, 124, '#2e4023', 5)}
      <path d="M112 156 Q130 146 148 156" stroke="#2e4023" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M78 190 C52 210 42 238 46 264" stroke="${main}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M182 190 C208 168 220 142 222 112" stroke="${main}" stroke-width="19" fill="none" stroke-linecap="round"/>
      <path d="M222 112 L236 44" stroke="#6e4a2e" stroke-width="8" stroke-linecap="round"/>
      <circle cx="238" cy="38" r="13" fill="${accent}"/>
      <path d="M96 228 q10 -16 22 -6 M140 248 q12 -14 24 -4" stroke="${accent}" stroke-width="6" fill="none"/>`,
    warden: `
      <path d="M60 92 L34 44 L84 66 Z M200 92 L226 44 L176 66 Z" fill="${accent}"/>
      <path d="M130 52 C86 52 60 96 58 160 L64 300 H196 L202 160 C200 96 174 52 130 52 Z" fill="${main}"/>
      <path d="M92 84 H168 L160 150 H100 Z" fill="#00000040"/>
      ${eyes(112, 148, 114, glow, 8)}
      <path d="M130 84 V150" stroke="${accent}" stroke-width="6"/>
      <path d="M84 196 H176 M80 238 H180" stroke="${accent}" stroke-width="8" opacity="0.7"/>
      <circle cx="130" cy="216" r="17" fill="none" stroke="${glow}" stroke-width="6"/>
      <path d="M62 176 C36 202 28 236 34 266 M198 176 C224 202 232 236 226 266" stroke="${main}" stroke-width="27" fill="none" stroke-linecap="round"/>`,
    seraph: `
      <path d="M92 140 C46 128 16 92 12 44 C52 66 84 100 98 130 Z" fill="${main}"/>
      <path d="M168 140 C214 128 244 92 248 44 C208 66 176 100 162 130 Z" fill="${main}"/>
      <path d="M96 190 C58 188 32 168 22 136 C56 146 84 164 98 180 Z" fill="${accent}" opacity="0.8"/>
      <path d="M164 190 C202 188 228 168 238 136 C204 146 176 164 162 180 Z" fill="${accent}" opacity="0.8"/>
      <ellipse cx="130" cy="46" rx="46" ry="13" fill="none" stroke="${accent}" stroke-width="8"/>
      <path d="M130 76 C100 96 88 180 84 300 H176 C172 180 160 96 130 76 Z" fill="${main}"/>
      <ellipse cx="130" cy="112" rx="28" ry="36" fill="#2e1e14"/>
      ${eyes(119, 141, 108, glow, 6)}
      <path d="M130 160 c11 14 16 21 16 29 a16 15 0 1 1 -32 0 c0 -8 5 -15 16 -29" fill="${accent}"/>
      <path d="M88 180 C64 204 56 234 58 260 M172 180 C196 204 204 234 202 260" stroke="${main}" stroke-width="17" fill="none" stroke-linecap="round"/>`,
    mime: `
      <path d="M130 78 C98 98 86 184 82 300 H178 C174 184 162 98 130 78 Z" fill="${main}"/>
      <path d="M104 120 H156 M100 170 H160 M98 220 H162" stroke="${accent}" stroke-width="9"/>
      <ellipse cx="130" cy="112" rx="33" ry="41" fill="#ffffff"/>
      ${eyes(117, 143, 106, '#17122b', 5)}
      <path d="M112 138 Q130 152 148 138" stroke="#c94a6a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M96 82 A40 30 0 0 1 164 82 L158 66 A34 24 0 0 0 102 66 Z" fill="#17122b"/>
      <circle cx="130" cy="52" r="9" fill="${accent}"/>
      <path d="M86 176 C58 168 40 148 36 122 M174 176 C202 168 220 148 224 122" stroke="${main}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <circle cx="36" cy="116" r="11" fill="#fff"/><circle cx="224" cy="116" r="11" fill="#fff"/>`,
    tyrant: `
      <path d="M96 150 C40 140 8 96 6 36 C56 62 92 104 104 140 Z" fill="#6e2438"/>
      <path d="M164 150 C220 140 252 96 254 36 C204 62 168 104 156 140 Z" fill="#6e2438"/>
      <path d="M100 206 C60 202 34 180 24 146 C60 158 88 178 102 194 Z" fill="${accent}" opacity="0.75"/>
      <path d="M160 206 C200 202 226 180 236 146 C200 158 172 178 158 194 Z" fill="${accent}" opacity="0.75"/>
      <path d="M130 84 C92 104 76 190 72 300 H188 C184 190 168 104 130 84 Z" fill="${main}"/>
      <path d="M92 84 L98 40 L116 68 L130 30 L144 68 L162 40 L168 84 Z" fill="${accent}"/>
      <circle cx="130" cy="66" r="8" fill="#ff5a3a"/><circle cx="104" cy="72" r="6" fill="#ff5a3a"/><circle cx="156" cy="72" r="6" fill="#ff5a3a"/>
      <ellipse cx="130" cy="124" rx="36" ry="44" fill="#1d0f18"/>
      ${eyes(115, 145, 118, glow, 7)}
      <path d="M108 152 L120 140 L130 154 L140 140 L152 152" stroke="${glow}" stroke-width="6" fill="none" stroke-linejoin="round"/>
      <path d="M130 196 c13 16 19 24 19 33 a19 17 0 1 1 -38 0 c0 -9 6 -17 19 -33" fill="${accent}"/>
      <path d="M80 186 C50 210 40 242 44 272 M180 186 C210 210 220 242 216 272" stroke="${main}" stroke-width="23" fill="none" stroke-linecap="round"/>
      <path d="M44 272 l-6 20 M58 274 l0 20 M216 272 l6 20 M202 274 l0 20" stroke="${glow}" stroke-width="6" stroke-linecap="round"/>`,
  };
  const body = bodies[artKey] || bodies.acolyte;
  return `<svg class="fighter-art enemy-art" viewBox="0 0 260 320" aria-hidden="true">${shadow}${body}</svg>`;
}
