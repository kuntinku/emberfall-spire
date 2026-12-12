// EMBERFALL SPIRE art: every creature and icon is a hand-drawn inline SVG silhouette,
// lit from below by the spire's fire. No image files, no network — just paths and gradients.
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});
  let uid = 0;

  function creature(art, hue) {
    const id = 'g' + (++uid);
    const body = `hsl(${hue},45%,26%)`, dark = `hsl(${hue},50%,14%)`, lite = `hsl(${hue},70%,55%)`, glow = 'hsl(32,100%,62%)';
    const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 4}" fill="${glow}"/><circle cx="${x}" cy="${y}" r="${(r || 4) * 2.4}" fill="${glow}" opacity="0.25"/>`;
    const shapes = {
      slime: `<path d="M100 38 C140 38 168 82 168 124 C168 158 140 172 100 172 C60 172 32 158 32 124 C32 82 60 38 100 38Z" fill="url(#${id})"/>
        <path d="M52 96 q10 14 24 6 M124 102 q14 8 24-6" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
        ${eye(76, 92)}${eye(124, 92)}<path d="M82 128 q18 12 36 0" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="64" cy="60" r="10" fill="${lite}" opacity="0.5"/><circle cx="140" cy="140" r="7" fill="${lite}" opacity="0.4"/>`,
      imp: `<path d="M100 52 L66 18 L78 58 M100 52 L134 18 L122 58" fill="${dark}"/>
        <ellipse cx="100" cy="92" rx="42" ry="48" fill="url(#${id})"/>
        <path d="M58 104 L24 140 L52 146 M142 104 L176 140 L148 146" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
        <path d="M78 140 L70 176 M122 140 L130 176" stroke="${dark}" stroke-width="14" stroke-linecap="round"/>
        ${eye(84, 84)}${eye(116, 84)}<path d="M78 112 q22 16 44 0 l-8 14 l-8-10 l-6 12 l-6-12 l-8 10z" fill="#fff2df"/>`,
      hound: `<ellipse cx="104" cy="116" rx="62" ry="38" fill="url(#${id})"/>
        <path d="M44 96 L14 78 L30 112 L12 118 L44 132Z" fill="${body}"/>
        <path d="M52 74 L40 40 L70 62 M84 70 L86 36 L104 64" fill="${dark}"/>
        <path d="M66 146 L60 178 M140 146 L146 178" stroke="${dark}" stroke-width="15" stroke-linecap="round"/>
        <path d="M162 100 q30-18 26-46" stroke="${body}" stroke-width="11" fill="none" stroke-linecap="round"/>
        ${eye(52, 96, 4.5)}<path d="M20 116 l10 10 l8-12" stroke="#fff2df" stroke-width="5" fill="none"/>`,
      robber: `<path d="M100 30 C132 30 148 58 146 92 L158 176 L42 176 L54 92 C52 58 68 30 100 30Z" fill="url(#${id})"/>
        <ellipse cx="100" cy="82" rx="30" ry="34" fill="${dark}"/>${eye(88, 80)}${eye(112, 80)}
        <path d="M70 124 h60" stroke="${glow}" stroke-width="5" stroke-linecap="round"/>
        <path d="M146 118 L182 96 L172 138Z" fill="${lite}"/><circle cx="100" cy="150" r="9" fill="${glow}"/>`,
      revenant: `<path d="M100 26 L116 84 L160 52 L128 104 L172 108 L130 130 L150 176 L100 146 L50 176 L70 130 L28 108 L72 104 L40 52 L84 84Z" fill="url(#${id})"/>
        <ellipse cx="100" cy="104" rx="27" ry="36" fill="${dark}"/>${eye(89, 98)}${eye(111, 98)}
        <path d="M86 126 q14 10 28 0" stroke="${lite}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      golem: `<rect x="52" y="66" width="96" height="96" rx="16" fill="url(#${id})"/>
        <rect x="72" y="26" width="56" height="46" rx="10" fill="${body}"/>
        <rect x="14" y="76" width="36" height="78" rx="14" fill="${dark}"/><rect x="150" y="76" width="36" height="78" rx="14" fill="${dark}"/>
        <rect x="62" y="160" width="30" height="22" fill="${dark}"/><rect x="108" y="160" width="30" height="22" fill="${dark}"/>
        ${eye(88, 48)}${eye(112, 48)}<circle cx="100" cy="112" r="20" fill="${glow}"/><circle cx="100" cy="112" r="34" fill="${glow}" opacity="0.22"/>
        <path d="M60 84 h80 M60 140 h80" stroke="${dark}" stroke-width="5" opacity="0.6"/>`,
      acolyte: `<path d="M100 22 C128 22 142 48 140 80 L154 178 L46 178 L60 80 C58 48 72 22 100 22Z" fill="url(#${id})"/>
        <path d="M100 22 L100 178" stroke="${dark}" stroke-width="5" opacity="0.55"/>
        <ellipse cx="100" cy="74" rx="27" ry="32" fill="${dark}"/>${eye(89, 72)}${eye(111, 72)}
        <circle cx="100" cy="118" r="13" fill="none" stroke="${glow}" stroke-width="5"/><path d="M100 105 v26 M87 118 h26" stroke="${glow}" stroke-width="5"/>`,
      spider: `<ellipse cx="100" cy="118" rx="44" ry="38" fill="url(#${id})"/><circle cx="100" cy="76" r="26" fill="${body}"/>
        ${[0, 1, 2, 3].map((i) => `<path d="M${66 - i * 4} ${104 + i * 14} L${22 - i * 2} ${78 + i * 26} L${14 + i * 4} ${128 + i * 14}" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M${134 + i * 4} ${104 + i * 14} L${178 + i * 2} ${78 + i * 26} L${186 - i * 4} ${128 + i * 14}" stroke="${dark}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
        ${eye(88, 72, 5)}${eye(112, 72, 5)}${eye(100, 60, 3.5)}
        <path d="M86 92 l6 14 l8-12 l8 12 l6-14" stroke="#e8fbff" stroke-width="5" fill="none"/>`,
      knight: `<path d="M62 178 L70 96 L130 96 L138 178Z" fill="url(#${id})"/>
        <path d="M64 92 C64 44 82 24 100 24 C118 24 136 44 136 92 L124 104 L76 104Z" fill="${body}"/>
        <path d="M100 24 q4-20 26-22 q-8 14-6 26" fill="${glow}"/>
        <rect x="76" y="66" width="48" height="9" rx="4" fill="${dark}"/>${eye(88, 70, 3)}${eye(112, 70, 3)}
        <path d="M40 96 L22 178 L58 168 L62 104Z" fill="${dark}"/><path d="M150 60 L172 150" stroke="${lite}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="100" cy="132" r="12" fill="${glow}"/>`,
      herald: `<path d="M86 92 C40 60 16 66 8 34 C44 40 76 58 92 78 M114 92 C160 60 184 66 192 34 C156 40 124 58 108 78" fill="${dark}"/>
        <path d="M100 44 C124 44 136 70 134 104 L142 178 L58 178 L66 104 C64 70 76 44 100 44Z" fill="url(#${id})"/>
        <circle cx="100" cy="66" r="24" fill="${body}"/>${eye(91, 64)}${eye(109, 64)}
        <path d="M100 96 L84 128 h14 L88 158 L120 118 h-15 L116 96Z" fill="${glow}"/>`,
      witch: `<path d="M100 8 L132 78 L68 78Z" fill="${dark}"/><ellipse cx="100" cy="82" rx="52" ry="12" fill="${body}"/>
        <path d="M100 84 C126 84 138 108 136 138 L148 178 L52 178 L64 138 C62 108 74 84 100 84Z" fill="url(#${id})"/>
        <circle cx="100" cy="108" r="24" fill="${dark}"/>${eye(91, 106)}${eye(109, 106)}
        <path d="M140 120 L178 84" stroke="${lite}" stroke-width="7" stroke-linecap="round"/><circle cx="182" cy="80" r="11" fill="${glow}"/>`,
      brute: `<ellipse cx="100" cy="112" rx="56" ry="62" fill="url(#${id})"/>
        <circle cx="100" cy="52" r="30" fill="${body}"/>
        <path d="M46 96 L14 140 M154 96 L186 140" stroke="${dark}" stroke-width="22" stroke-linecap="round"/>
        ${[52, 78, 122, 148].map((x) => `<path d="M${x} 30 q10 18 0 30 q-10-12 0-30" fill="${glow}"/>`).join('')}
        ${eye(88, 50, 5)}${eye(112, 50, 5)}<path d="M80 72 q20 12 40 0" stroke="${dark}" stroke-width="6" fill="none"/>
        <path d="M64 128 h72" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>`,
      warden: `<path d="M64 178 L72 100 L128 100 L136 178Z" fill="url(#${id})"/>
        <path d="M70 96 C70 52 84 34 100 34 C116 34 130 52 130 96Z" fill="${body}"/>
        <rect x="80" y="66" width="40" height="8" rx="4" fill="${dark}"/>${eye(90, 70, 3)}${eye(110, 70, 3)}
        <path d="M28 84 h44 v52 q-22 26-44 0Z" fill="${dark}"/><path d="M50 96 v44 M34 112 h32" stroke="${glow}" stroke-width="6"/>
        <path d="M156 22 L156 178" stroke="${lite}" stroke-width="7" stroke-linecap="round"/><path d="M156 8 L146 34 h20Z" fill="${glow}"/>`,
      saint: `<circle cx="100" cy="40" r="30" fill="none" stroke="${glow}" stroke-width="7"/>
        <path d="M100 58 C128 58 140 86 138 120 L150 178 L50 178 L62 120 C60 86 72 58 100 58Z" fill="url(#${id})"/>
        <ellipse cx="100" cy="94" rx="25" ry="31" fill="${dark}"/>${eye(90, 90)}${eye(110, 90)}
        <path d="M100 128 v34 M84 142 h32" stroke="${glow}" stroke-width="7" stroke-linecap="round"/>`,
      tyrant: `<path d="M64 96 C24 70 8 78 4 40 C38 46 62 62 76 80 M136 96 C176 70 192 78 196 40 C162 46 138 62 124 80" fill="${dark}"/>
        <path d="M100 58 C140 58 158 96 154 140 L162 182 L38 182 L46 140 C42 96 60 58 100 58Z" fill="url(#${id})"/>
        <path d="M62 62 L54 22 L82 46 L100 14 L118 46 L146 22 L138 62Z" fill="${glow}"/>
        <ellipse cx="100" cy="104" rx="36" ry="42" fill="${dark}"/>${eye(85, 98, 5.5)}${eye(115, 98, 5.5)}
        <path d="M72 132 q28 18 56 0 l-9 16 l-9-12 l-10 14 l-10-14 l-9 12z" fill="#fff2df"/>
        <circle cx="100" cy="168" r="10" fill="${glow}"/>`,
      hero: `<path d="M100 30 C126 30 140 54 138 88 L150 178 L50 178 L62 88 C60 54 74 30 100 30Z" fill="url(#${id})"/>
        <path d="M62 88 C60 54 74 30 100 30 C86 44 80 66 82 92 L70 178 L50 178Z" fill="${lite}" opacity="0.55"/>
        <ellipse cx="100" cy="76" rx="27" ry="32" fill="${dark}"/>${eye(89, 74)}${eye(111, 74)}
        <path d="M138 104 L176 58" stroke="#ffe9c4" stroke-width="9" stroke-linecap="round"/>
        <path d="M176 58 l10-16 l-2 20Z" fill="${glow}"/>
        <circle cx="100" cy="124" r="12" fill="${glow}"/><circle cx="100" cy="124" r="22" fill="${glow}" opacity="0.25"/>`,
    };
    return `<svg viewBox="0 0 200 200" class="creature-svg" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${lite}"/><stop offset="0.55" stop-color="${body}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient></defs>
      <ellipse cx="100" cy="182" rx="62" ry="11" fill="#000" opacity="0.45"/>
      ${shapes[art] || shapes.slime}</svg>`;
  }

  const ICON_PATHS = {
    blade: 'M4 20 L16 4 l4-2 -2 5 L8 19z M4 16 l4 4',
    shield: 'M12 3 l7 3 v6 c0 5-3 8-7 9 c-4-1-7-4-7-9 V6z',
    spark: 'M12 2 l2 7 7 3 -7 3 -2 7 -2-7 -7-3 7-3z',
    arc: 'M4 18 a10 10 0 0 1 16-12 M20 2 v6 h-6',
    fang: 'M6 3 q2 10 6 16 q-6-2-8-8z M18 3 q-2 10-6 16 q6-2 8-8z',
    pommel: 'M5 19 L15 9 M13 4 l7 7 M17 3 l4 4',
    cloak: 'M12 3 c5 3 7 8 7 18 H5 c0-10 2-15 7-18z',
    wave: 'M3 14 q4-6 9 0 t9 0 M3 19 q4-6 9 0 t9 0',
    dart: 'M4 20 L18 6 M14 4 h6 v6 M6 14 l4 4',
    caltrop: 'M12 4 v14 M5 18 l14-8 M19 18 L5 10',
    siphon: 'M12 21 C6 16 4 12 4 9 a5 5 0 0 1 8-3 a5 5 0 0 1 8 3 c0 3-2 7-8 12z',
    brace: 'M5 21 V8 l7-5 7 5 v13 M5 13 h14',
    smoke: 'M7 18 a4 4 0 1 1 3-7 a5 5 0 0 1 9 2 a4 4 0 1 1-1 5z',
    bell: 'M12 4 a6 6 0 0 1 6 6 c0 5 2 6 2 6 H4 s2-1 2-6 a6 6 0 0 1 6-6 M10 20 a2 2 0 0 0 4 0',
    muscle: 'M7 21 v-8 a5 5 0 0 1 10 0 v8 M7 13 H4 M17 13 h3',
    fist: 'M7 11 V6 a2 2 0 0 1 4 0 V5 a2 2 0 0 1 4 0 v1 a2 2 0 0 1 4 0 v7 a7 7 0 0 1-7 7 h-1 a7 7 0 0 1-7-7z',
    furnace: 'M6 21 V9 a6 6 0 0 1 12 0 v12 M9 21 v-6 a3 3 0 0 1 6 0 v6 M12 3 v3',
    boot: 'M8 3 v11 l-3 4 v3 h14 v-4 h-6 V3z',
    fumes: 'M8 21 c-3-4 3-6 0-10 M13 21 c-3-4 3-6 0-10 M18 21 c-3-4 3-6 0-10',
    barrier: 'M12 3 v18 M5 8 l7-5 7 5 M5 16 l7 5 7-5',
    blood: 'M12 3 c4 6 7 9 7 13 a7 7 0 1 1-14 0 c0-4 3-7 7-13z',
    offering: 'M4 12 h16 l-3 8 H7z M12 12 c-3-3 3-5 0-9 c4 3 5 6 3 9',
    trance: 'M12 3 a9 9 0 1 0 9 9 M12 8 a4 4 0 1 0 4 4',
    sunder: 'M5 19 L17 7 M14 3 l7 7 M17 14 l3 3-4 4-3-3z',
    boomerang: 'M4 20 C4 10 10 4 20 4 C14 8 10 12 9 21z',
    pyre: 'M12 2 c2 6 8 8 8 14 a8 8 0 1 1-16 0 c0-6 6-8 8-14z',
    shock: 'M13 2 L5 13 h6 l-2 9 9-12 h-6z',
    entrench: 'M4 21 V10 h5 V6 h6 v4 h5 v11 M10 21 v-6 h4 v6',
    wind: 'M3 9 h11 a3 3 0 1 0-3-3 M2 14 h15 a3 3 0 1 1-3 3',
    cloud: 'M7 19 a5 5 0 1 1 2-9 a6 6 0 0 1 10 3 a4 4 0 0 1-2 6z',
    mend: 'M12 5 v14 M5 12 h14',
    rage: 'M12 3 l3 6 6-2-4 5 5 3-7 1-1 6-4-5-6 2 3-6-6-3 7-1z',
    anvil: 'M4 8 h13 l3 4 h-7 v4 h3 v4 H8 v-4 h3 v-4 H6z',
    immolate: 'M12 2 c3 7 9 9 9 15 a9 9 0 1 1-18 0 c0-6 6-8 9-15z M12 22 a4 4 0 0 1-4-4 c0-3 3-4 4-7 c1 3 4 4 4 7 a4 4 0 0 1-4 4z',
    tyrant: 'M4 18 L6 7 l6 5 0-8 4 7 4-7 0 8 6-5 2 11z M4 21 h16',
    wall: 'M4 21 V6 h4 V3 h4 v3 h4 V3 h4 v18 M4 12 h16 M4 17 h16',
    limit: 'M12 3 v18 M6 8 l6-5 6 5 M6 16 l6 5 6-5',
    harvest: 'M18 3 C10 6 6 12 6 20 M18 3 c1 8-3 14-10 16',
    devour: 'M4 8 q8 6 16 0 q-2 10-8 12 q-6-2-8-12z M8 10 l2 4 M16 10 l-2 4',
    heart: 'M12 21 C5 15 3 11 3 8 a5 5 0 0 1 9-3 a5 5 0 0 1 9 3 c0 3-2 7-9 13z',
    shroud: 'M12 3 c5 4 7 9 7 18 H5 c0-9 2-14 7-18z M9 11 h.01 M15 11 h.01',
    meteor: 'M14 4 a6 6 0 1 1-6 8 M14 4 L21 2 M11 8 L18 5 M9 12 l7-2',
    burn: 'M12 3 c2 5 7 7 7 12 a7 7 0 1 1-14 0 c0-5 5-7 7-12z',
    wound: 'M6 4 l12 16 M18 4 L6 20',
    doubt: 'M9 9 a3 3 0 1 1 4 3 c-1 0-1 1-1 3 M12 19 h.01',
    drum: 'M5 8 a7 3 0 0 0 14 0 a7 3 0 0 0-14 0 M5 8 v9 a7 3 0 0 0 14 0 V8',
    scales: 'M12 3 v18 M5 7 h14 M5 7 l-3 7 a4 3 0 0 0 6 0z M19 7 l-3 7 a4 3 0 0 0 6 0z',
    anchor: 'M12 3 v15 M7 8 a3 3 0 1 0 10 0 M5 13 a8 8 0 0 0 14 0 M5 13 l-1-4 M19 13 l1-4',
    lantern: 'M9 3 h6 M10 3 v3 h4 V3 M8 21 l2-15 h4 l2 15z M12 10 v5',
    vial: 'M10 3 h4 M11 3 v6 l-4 8 a3 3 0 0 0 3 4 h4 a3 3 0 0 0 3-4 l-4-8 V3',
    marbles: 'M8 9 a4 4 0 1 0 .01 0 M16 15 a4 4 0 1 0 .01 0 M17 6 a3 3 0 1 0 .01 0',
    plate: 'M12 3 l8 4 v5 c0 5-4 8-8 9 c-4-1-8-4-8-9 V7z M12 8 v8',
    nib: 'M12 3 l5 10-5 8-5-8z M12 8 v6',
    kunai: 'M12 2 l3 9-3 4-3-4z M12 15 v4 a2 2 0 1 0 2 2',
    shuriken: 'M12 2 l2 7 7-2-5 5 5 5-7-2-2 7-2-7-7 2 5-5-5-5 7 2z',
    meat: 'M15 4 a6 6 0 1 1-6 8 L5 18 a2 2 0 1 0 3 3 l4-4 a6 6 0 0 0 3-13z',
    idol: 'M9 21 V9 a3 3 0 0 1 6 0 v12 M7 21 h10 M10 13 h.01 M14 13 h.01',
    wheel: 'M12 12 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0-16 0 M12 4 v16 M4 12 h16 M6 6 l12 12 M18 6 L6 18',
    egg: 'M12 3 c4 4 6 8 6 12 a6 6 0 1 1-12 0 c0-4 2-8 6-12z',
    dream: 'M12 12 m-9 0 a9 9 0 1 0 18 0 a9 9 0 1 0-18 0 M5 8 l14 8 M19 8 L5 16 M12 3 v18',
    flower: 'M12 12 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0-6 0 M12 3 a3 3 0 0 1 0 6 M12 21 a3 3 0 0 1 0-6 M3 12 a3 3 0 0 1 6 0 M21 12 a3 3 0 0 1-6 0',
    thread: 'M7 4 h10 M7 20 h10 M8 4 v16 M16 4 v16 M8 8 l8 3 M8 13 l8 3',
    flask: 'M10 3 h4 M11 3 v5 l-5 10 a3 3 0 0 0 3 4 h6 a3 3 0 0 0 3-4 l-5-10 V3 M8 15 h8',
    coin: 'M12 12 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0-16 0 M12 7 v10 M15 9 a3 2 0 0 0-6 1 c0 3 6 2 6 4 a3 2 0 0 1-6 1',
    campfire: 'M12 4 c2 4 5 5 5 9 a5 5 0 1 1-10 0 c0-4 3-5 5-9z M4 21 l16-4 M4 17 l16 4',
    shop: 'M5 10 l1-6 h12 l1 6 a3 3 0 0 1-6 0 a3 3 0 0 1-6 0 a3 3 0 0 1-2-0z M6 13 v8 h12 v-8',
    question: 'M9 9 a3 3 0 1 1 4 3 c-1 0-1 1-1 3 M12 19 h.01',
    skull: 'M12 3 a8 8 0 0 1 8 8 c0 4-2 5-4 6 v4 H8 v-4 c-2-1-4-2-4-6 a8 8 0 0 1 8-8z M9 12 h.01 M15 12 h.01',
    crown: 'M4 18 L6 7 l6 5 0-8 4 7 4-7 0 8 6-5 2 11z',
    sword: 'M5 19 L16 8 M14 4 l6 6 M17 3 l4 4-3 3-4-4z M4 15 l5 5',
    stairs: 'M4 20 h5 v-5 h5 v-5 h6',
  };
  function icon(name, cls) {
    const d = ICON_PATHS[name] || ICON_PATHS.spark;
    return `<svg viewBox="0 0 24 24" class="icon ${cls || ''}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  EF.creatureArt = creature;
  EF.icon = icon;
})();
