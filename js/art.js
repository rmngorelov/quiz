// art.js
// Drawings, as SVG text. Stamp pictures are matched to stops by the stop's id;
// a stop without a picture shows the first letter block of its Korean name.
const Art = (() => {
  const STAMPS = {
    "seoul-station": `
      <path d="M8 50V30h12v20M44 50V30h12v20M20 50V26h24v24M5 50h54"/>
      <path d="M22 26c0-7 4-11 10-11s10 4 10 11M32 15V9M18 26h28"/>
      <path class="solid" d="M27 50V39a5 5 0 0 1 10 0v11z"/>
      <path d="M14 36v6M50 36v6M32 20v2"/>`,
    bukchon: `
      <path class="solid" d="M4 27c8 0 13-4 17-11h22c4 7 9 11 17 11-3 3-7 4-11 4H15c-4 0-8-1-11-4z"/>
      <path d="M13 31v18M51 31v18M8 49h48M25 31v18M39 31v18M25 40h14M32 31v18M13 40h12M39 40h12M8 54h48"/>`,
    dongdaemun: `
      <path class="solid" d="M7 24c6 0 9-3 12-7h26c3 4 6 7 12 7-2 3-5 3-8 3H15c-3 0-6 0-8-3z"/>
      <path class="solid" d="M17 13c4 0 6-2 8-5h14c2 3 4 5 8 5z"/>
      <path d="M17 27v7M47 27v7M27 27v7M37 27v7M22 13v4M42 13v4M6 54l4-20h44l4 20z"/>
      <path class="solid" d="M25 54v-8a7 7 0 0 1 14 0v8z"/>`,
    gyeongbokgung: `
      <circle class="solid" cx="46" cy="15" r="7"/>
      <path d="M22 9a7 7 0 1 0 0 12 6 6 0 0 1 0-12z"/>
      <path class="solid" d="M32 22l9 18H23z"/>
      <path d="M23 40l-6-11-11 17M41 40l6-11 11 17M12 38l5-4M52 38l-5-4"/>
      <path d="M5 49q4.5-4 9 0t9 0 9 0 9 0 9 0 9 0M9 55q4.5-4 9 0t9 0 9 0 9 0 9 0"/>`,
    hongdae: `
      <path class="solid" d="M36 12a9 9 0 0 1 15 10L41 30 30 21z"/>
      <path d="M28 23l11 9L16 54l-5-4zM39 14l11 9M11 50l-5 6"/>
      <path d="M12 26V12l9-3v13"/>
      <circle class="solid" cx="9.5" cy="26" r="3"/><circle class="solid" cx="18.5" cy="22" r="3"/>
      <path d="M48 40v9M53 37v15M43 43v4M58 41v7"/>`,
    gwangjang: `
      <path class="solid" d="M8 32h48c0 12-7 20-17 21v3H25v-3C15 52 8 44 8 32z"/>
      <path d="M5 32h54M36 28L54 8M42 28L59 12"/>
      <path d="M16 26c-4-4 4-6 0-11M25 26c-4-5 4-7 0-13"/>`,
    namsan: `
      <path d="M5 55c8-2 13-11 27-11s19 9 27 11z"/>
      <path class="solid" d="M24 26h16l-3 8H27z"/>
      <path d="M28 44V34M36 44V34M26 26v-4h12v4M32 22V6M29 16h6M30 11h4"/>
      <path d="M12 42c0-3 4-3 4 0M49 41c0-3 4-3 4 0"/>`,
    banpo: `
      <path class="solid" d="M4 22h56v6H4z"/>
      <path d="M14 28v20M32 28v20M50 28v20M4 18h56M10 22v-4M21 22v-4M32 22v-4M43 22v-4M54 22v-4"/>
      <path d="M20 30c5 2 6 8 6 15M24 30c3 3 4 7 4 13M44 30c-5 2-6 8-6 15M40 30c-3 3-4 7-4 13"/>
      <path d="M5 53q4.5-4 9 0t9 0 9 0 9 0 9 0 9 0"/>`,
    hangang: `
      <circle cx="17" cy="42" r="11"/><circle cx="47" cy="42" r="11"/>
      <path d="M17 42l8-19h15l7 19M25 23l7 19h-15M40 23l-8 19M40 23l-2-7h7M21 21h8"/>
      <circle class="solid" cx="32" cy="42" r="2.5"/>
      <path d="M4 56h56"/>`,
    gwanghwamun: `
      <path d="M32 18c-6-5-15-6-25-5v35c10-1 19 0 25 5 6-5 15-6 25-5V13c-10-1-19 0-25 5zM32 18v35"/>
      <path d="M13 23h11M24 23c0 6-3 9-9 11M40 22h12M46 18v4"/>
      <circle cx="46" cy="32" r="5"/>`,
  };

  function stamp(stop) {
    const picture = STAMPS[stop.id];
    return `<svg class="stamp-art" viewBox="0 0 64 64" aria-hidden="true">${
      picture ||
      `<text class="solid" x="32" y="45" text-anchor="middle" font-size="38">${stop.korean.replace(/[<>&]/g, "").charAt(0)}</text>`
    }</svg>`;
  }

  // One car faces each way, with a coloured stripe like a real Seoul train.
  function train(cars = 4) {
    const carWidth = 112;
    const width = cars * carWidth;
    const windows = (x, from, to) =>
      Array.from(
        { length: to - from },
        (_, i) =>
          `<rect class="train-glass" x="${x + 12 + (from + i) * 24}" y="15" width="16" height="15" rx="3"/>`,
      ).join("");
    const body = Array.from({ length: cars }, (_, i) => {
      const x = i * carWidth;
      const isFront = i === cars - 1;
      const shape = isFront
        ? `M${x + 2} 6h84c14 0 21 13 22 27v9h-${106}z`
        : i === 0
          ? `M${x + 24} 6h86v36H${x + 2}v-9C${x + 3} 19 ${x + 10} 6 ${x + 24} 6z`
          : `M${x + 2} 6h108v36H${x + 2}z`;
      return `
        <path class="train-body" d="${shape}"/>
        <path class="train-stripe" d="M${x + 2} 33h${isFront ? 106 : 108}v5H${x + 2}z"/>
        ${windows(x, i === 0 ? 1 : 0, isFront ? 3 : 4)}
        ${isFront ? `<path class="train-glass" d="M${x + 87} 13c8 1 13 8 15 17H${x + 87}z"/><circle class="train-light" cx="${x + 102}" cy="35.5" r="2.5"/>` : ""}
        <path class="train-wheel" d="M${x + 16} 42h22v5H${x + 16}zM${x + 74} 42h22v5H${x + 74}z"/>`;
    }).join("");
    return `<svg class="train" viewBox="0 0 ${width} 48" aria-hidden="true">${body}</svg>`;
  }

  const TOWERS = [
    // x, width, height: far row, then near row
    [
      [40, 60, 70],
      [120, 44, 104],
      [180, 70, 60],
      [300, 50, 92],
      [365, 64, 66],
      [470, 40, 118],
      [525, 74, 74],
      [640, 52, 96],
      [720, 60, 64],
      [842, 46, 88],
      [1130, 54, 84],
      [1200, 40, 112],
      [1254, 66, 70],
      [1350, 48, 96],
      [1560, 60, 78],
      [1636, 44, 108],
      [1700, 70, 62],
      [1810, 50, 98],
      [1880, 66, 72],
      [1990, 42, 116],
      [2050, 70, 66],
      [2170, 56, 90],
      [2260, 70, 70],
    ],
    [
      [0, 84, 42],
      [96, 60, 58],
      [190, 96, 38],
      [320, 58, 62],
      [410, 90, 44],
      [540, 56, 56],
      [620, 96, 40],
      [744, 60, 60],
      [830, 84, 42],
      [1150, 90, 42],
      [1262, 56, 60],
      [1330, 84, 44],
      [1520, 88, 46],
      [1630, 58, 60],
      [1720, 96, 40],
      [1850, 60, 58],
      [1940, 90, 42],
      [2060, 58, 60],
      [2150, 96, 42],
      [2290, 80, 56],
    ],
  ];

  const blocks = (row, base) =>
    row
      .map(
        ([x, w, h]) =>
          `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 20}"/>`,
      )
      .join("");

  const litWindows = (row, base) =>
    row
      .flatMap(([x, w, h], n) =>
        Array.from({ length: Math.floor((w - 12) / 14) }, (_, col) =>
          Array.from({ length: Math.floor((h - 12) / 14) }, (_, line) =>
            (n * 7 + col * 5 + line * 3) % 4 === 0
              ? `<rect x="${x + 9 + col * 14}" y="${base - h + 9 + line * 14}" width="6" height="7"/>`
              : "",
          ),
        ).flat(),
      )
      .join("");

  // The Han River with the city behind it. Extra wide so any screen can crop it.
  function scene() {
    const piers = Array.from({ length: 16 }, (_, i) => {
      const x = i * 160;
      return `<path class="pier" d="M${x - 11} 318h22v66h-22z"/>
        <path class="pier-shade" d="M${x + 3} 318h8v66h-8z"/>
        <path class="arch" d="M${x + 11} 336c20-14 118-14 138 0v-18H${x + 11}z"/>`;
    }).join("");
    const ripples = [
      [140, 372, 90],
      [420, 396, 120],
      [610, 366, 60],
      [820, 398, 90],
      [960, 372, 110],
      [1190, 392, 150],
      [1230, 366, 70],
      [1420, 402, 80],
      [1560, 376, 100],
      [1810, 398, 130],
      [2040, 370, 80],
      [2230, 394, 100],
    ]
      .map(([x, y, w]) => `<path d="M${x} ${y}h${w}"/>`)
      .join("");

    return `<svg class="scene" viewBox="0 0 2400 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="sky-top"/><stop offset="1" class="sky-low"/>
        </linearGradient>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="river-top"/><stop offset="1" class="river-low"/>
        </linearGradient>
      </defs>
      <rect width="2400" height="420" fill="url(#sky)"/>
      <circle class="sun-glow" cx="1240" cy="150" r="86"/>
      <circle class="sun" cx="1240" cy="150" r="54"/>
      <path class="cloud" d="M860 74h132a15 15 0 0 0-22-20 25 25 0 0 0-46-5 21 21 0 0 0-36 10 15 15 0 0 0-28 15zM1400 60h108a13 13 0 0 0-20-16 21 21 0 0 0-39-3 17 17 0 0 0-29 8 12 12 0 0 0-20 11zM430 100h120a14 14 0 0 0-21-18 23 23 0 0 0-42-4 19 19 0 0 0-33 9 13 13 0 0 0-24 13zM1900 90h120a14 14 0 0 0-21-18 23 23 0 0 0-42-4 19 19 0 0 0-33 9 13 13 0 0 0-24 13z"/>
      <path class="peaks-far" d="M0 330V214c70-20 120-66 190-70 60 24 90 60 160 66 70-14 130-84 200-96 34 14 60 52 96 62 40-14 62-46 104-54 60 30 110 92 190 100 90-6 140-52 210-52s150 56 250 52c80-8 130-88 206-92 40 14 58 44 92 54 34-10 60-40 96-44 70 20 120 76 206 80 80-8 130-60 200-62 80 14 130 50 200 62v110z"/>
      <path class="peaks-near" d="M0 330v-66c120-24 210-46 330-34s200 34 330 24c60-6 90-20 130-34 70-28 120-62 190-62 80 0 130 44 200 74 90 34 220 30 340 14s230-36 360-24 200 24 330 10c70-6 120-8 190-6v104z"/>
      <path class="tower-dark" d="M972 160h16v-34h-16z"/>
      <path class="tower" d="M954 108h52l-9 22h-34zM960 100h40v8h-40z"/>
      <path class="tower-dark" d="M984 108h22l-9 22h-13z"/>
      <path class="tower" d="M977 100V74h6v26zM978.5 74V38h3v36z"/>
      <path class="lotte" d="M1448 330c0-110 10-200 27-262h10c17 62 27 152 27 262z"/>
      <path class="lotte-shade" d="M1482 68h3c17 62 27 152 27 262h-26c4-90 4-180-4-262z"/>
      <g class="city-far">${blocks(TOWERS[0], 312)}</g>
      <g class="city-near">${blocks(TOWERS[1], 322)}</g>
      <g class="lit">${litWindows(TOWERS[0], 312)}${litWindows(TOWERS[1], 322)}</g>
      <rect y="336" width="2400" height="84" fill="url(#river)"/>
      <path class="sun-path" d="M1190 336h100l26 84h-152z"/>
      <g class="ripples">${ripples}</g>
      ${piers}
      <path class="deck" d="M0 306h2400v12H0z"/>
      <path class="deck-line" d="M0 318h2400v4H0z"/>
    </svg>`;
  }

  const icon = (paths) =>
    `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

  const ICONS = {
    listen: icon(
      `<path class="solid" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>`,
    ),
    soundOn: icon(
      `<path class="solid" d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M12 5.5V4M10.5 21h3"/>`,
    ),
    soundOff: icon(
      `<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM12 5.5V4M10.5 21h3M4 4l16 16"/>`,
    ),
    back: icon(`<path d="M14.5 5.5L8 12l6.5 6.5"/>`),
    next: icon(`<path d="M9.5 5.5L16 12l-6.5 6.5"/>`),
    erase: icon(`<path d="M9 5.5h11.5v13H9L3 12zM12 9.5l5 5M17 9.5l-5 5"/>`),
    shift: icon(`<path d="M12 4.5l7.5 8H15.5v6h-7v-6H4.5z"/>`),
    right: icon(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
    wrong: icon(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`),
  };

  return { stamp, train, scene, ICONS };
})();
