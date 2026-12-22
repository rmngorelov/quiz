// clothes.js
// Every piece of clothing: its names, colours, price and drawing.
//
// A drawing returns the parts it needs, and character.js puts them in order:
//   behind  behind the whole body (wings, an open umbrella, long hat ears)
//   front   on the body
//   sleeve  on the left arm; the right arm gets a mirrored copy
//   held    in the right hand
//   covers  true for hats that hide buns and ponytails
//   hidesLegs  true for the mermaid tail
//
// Pieces with a `price` are sold in the shop. The rest are gifts from neighbors
// (listed in data/words.json) or prizes for the practice test (in wardrobe.js).
const Clothes = (() => {
  const {
    shade,
    tint,
    flat,
    stroke,
    shape,
    oval,
    circle,
    group,
    both,
    star,
    sparkle,
    heart,
    flower,
    leaf,
    bow,
    number,
  } = Draw;

  const SLOTS = {
    head: { english: "Hats & hair", korean: "모자", box: "48 14 204 144" },
    face: { english: "Glasses", korean: "안경", box: "68 128 164 84" },
    top: { english: "Tops", korean: "윗옷", box: "64 218 172 116" },
    bottom: {
      english: "Skirts & pants",
      korean: "치마와 바지",
      box: "74 278 152 104",
    },
    dress: { english: "Dresses", korean: "원피스", box: "60 212 180 178" },
    socks: { english: "Socks", korean: "양말", box: "98 318 104 72" },
    shoes: { english: "Shoes", korean: "신발", box: "98 326 104 66" },
    back: { english: "Bags & wings", korean: "가방", box: "14 170 272 200" },
    neck: {
      english: "Necklaces & scarves",
      korean: "목도리",
      box: "96 226 108 112",
    },
    hand: {
      english: "In your hand",
      korean: "손에 들기",
      box: "160 196 116 150",
    },
  };

  const C = {
    pink: "#ff9dbb",
    rose: "#f0628a",
    red: "#ec5a5f",
    coral: "#ff8f7d",
    peach: "#ffc3a1",
    yellow: "#ffd866",
    lemon: "#fff0a8",
    mint: "#93dfc6",
    green: "#6fbf73",
    teal: "#3fa7a0",
    sky: "#93d0f7",
    blue: "#5b8fe6",
    navy: "#3d4b80",
    lilac: "#c8aef5",
    purple: "#8f6fd8",
    cream: "#fff3d9",
    white: "#ffffff",
    grey: "#b9b8c9",
    black: "#453c4e",
    brown: "#a8734f",
    straw: "#f2cf87",
    gold: "#f7c548",
    silver: "#d9dcec",
    denim: "#6d97cf",
  };

  // ---------- Pattern pieces that many clothes share ----------

  const NECKLINE = "M128 237C135 249 165 249 172 237";
  const TEE =
    "M127 236C113 239 110 251 109 263L105 307Q150 320 195 307L191 263C190 251 187 239 173 236C166 248 134 248 127 236z";
  // Sleeves stay open at the shoulder, so they blend into the body.
  const SHORT_SLEEVE =
    "M128 237C111 239 99 253 92 269Q102 280 116 281C120 270 126 263 134 259";
  const LONG_SLEEVE =
    "M128 237C109 242 93 264 83 281C85 291 98 297 109 294C114 281 123 267 134 260";
  const PUFF_SLEEVE =
    "M129 237C104 229 85 248 89 266C93 280 109 283 118 278C121 269 127 262 134 259";
  const HANBOK_SLEEVE =
    "M128 237C104 242 81 262 72 280C76 299 95 305 109 296C116 287 125 275 134 263";
  const PLEATS = "M112 287Q150 298 188 287L210 334Q150 353 90 334z";
  const FLARE = "M113 287Q150 298 187 287L206 336Q150 354 94 336z";
  const GOWN =
    "M127 236C113 240 111 252 111 264L114 284C104 304 90 326 83 344Q150 366 217 344C210 326 196 304 186 284L189 264C189 252 187 240 173 236C166 248 134 248 127 236z";
  const LONG_SKIRT =
    "M118 262Q150 270 182 262C200 296 216 334 222 366Q150 390 78 366C84 334 100 296 118 262z";
  const PANTS =
    "M110 290Q150 302 190 290L187 366Q170 372 154 366L150 318L146 366Q130 372 113 366z";
  const HEADBAND = "M72 152C70 106 104 81 150 81S230 106 228 152";
  const SHOE = "M113 378C110 365 118 357 130 356H147C150 364 150 372 149 378z";
  const SOLE = "M111 376H151Q152 387 144 387H120Q110 387 111 376z";

  const band = (color, width = 9) =>
    stroke(HEADBAND, shade(color, 0.42), width + 5) +
    stroke(HEADBAND, color, width);

  const pleatLines = (color) =>
    both(stroke("M124 293L111 341M137 296L131 346", color, 2, 0.6)) +
    stroke("M150 297V347", color, 2, 0.6);

  const spots = (list, r, color) =>
    list.map(([x, y]) => circle(x, y, r, color)).join("");

  const seeds = (list, color = "#ffe08a") =>
    list
      .map(([x, y]) =>
        flat(
          `M${x} ${y - 3.5}Q${x + 3.4} ${y + 3} ${x} ${y + 3}T${x} ${y - 3.5}z`,
          color,
        ),
      )
      .join("");

  const stars = (list, color) =>
    list.map(([x, y, r]) => star(x, y, r, color)).join("");

  const jeogori = (main, trim, ribbon, collar = main) => ({
    sleeve:
      shape(HANBOK_SLEEVE, main) +
      shape(
        "M72 280C76 299 95 305 109 296L113 289C99 296 84 289 80 270z",
        trim,
      ),
    front:
      shape(
        "M127 236C114 240 112 251 111 263L110 281Q150 293 190 281L189 263C188 251 186 240 173 236L152 262z",
        main,
      ) +
      flat("M130 238L150 262L170 238Q150 250 130 238z", "#fffaf2") +
      stroke("M128 238Q138 252 150 264", shade(collar, 0.42), 10) +
      stroke("M128 238Q138 252 150 264", collar, 6) +
      stroke("M172 238Q162 256 141 273", shade(collar, 0.42), 11) +
      stroke("M172 238Q162 256 141 273", collar, 7) +
      stroke("M168 239Q158 254 141 268", "#ffffff", 2.6) +
      shape("M138 274L130 330L142 332L146 275z", ribbon) +
      shape("M144 274L154 318L164 313L150 272z", ribbon) +
      shape(
        "M142 272C150 260 172 260 173 270C171 281 152 281 142 275z",
        ribbon,
      ) +
      circle(142, 273, 4.5, tint(ribbon, 0.2), shade(ribbon, 0.42)),
  });

  const gownSkirt = (main, trim) =>
    shape(LONG_SKIRT, main) +
    stroke(
      "M130 276C124 306 112 340 106 370M150 278V376M170 276C176 306 188 340 194 370",
      shade(main, 0.35),
      2,
      0.55,
    ) +
    stroke("M81 356Q150 380 219 356", trim, 6) +
    shape("M117 261Q150 270 183 261L185 272Q150 282 115 272z", "#fffaf2");

  const frames = (left, color, lens) =>
    both(stroke("M76 158L104 164", shade(color, 0.3), 5)) +
    stroke("M140 166Q150 160 160 166", shade(color, 0.42), 6) +
    stroke("M140 166Q150 160 160 166", color, 3) +
    left(122, lens) +
    left(178, lens);

  // ---------- The catalogue ----------

  const ITEMS = {};

  // `colors` lists the choices; each one is the set of colours `draw` receives.
  function add(id, slot, english, korean, colors, draw, extra = {}) {
    ITEMS[id] = { id, slot, english, korean, colors, draw, ...extra };
  }

  // ----- Clothes everyone starts with -----

  add(
    "tee",
    "top",
    "T-shirt",
    "티셔츠",
    [
      [C.white, C.coral],
      [C.pink, C.white],
      [C.mint, C.white],
      [C.sky, C.white],
      [C.yellow, C.coral],
      [C.lilac, C.white],
      [C.black, C.pink],
    ],
    (a, b) => ({
      sleeve: shape(SHORT_SLEEVE, a) + stroke("M96 270Q105 279 116 279", b, 4),
      front: shape(TEE, a) + stroke(NECKLINE, b, 5) + heart(150, 280, 12, b),
    }),
  );

  add(
    "shorts",
    "bottom",
    "Shorts",
    "반바지",
    [
      [C.denim, C.white],
      [C.coral, C.white],
      [C.mint, C.white],
      [C.lilac, C.white],
      [C.black, C.pink],
    ],
    (a, b) => ({
      front:
        shape(
          "M110 289Q150 301 190 289L194 329Q172 338 153 331L150 314L147 331Q128 338 106 329z",
          a,
        ) +
        stroke("M108 324Q128 332 146 326M192 324Q172 332 154 326", b, 3) +
        stroke("M150 297V314", shade(a, 0.35), 2.2),
    }),
  );

  add(
    "skirt",
    "bottom",
    "Skirt",
    "치마",
    [
      [C.pink, C.white],
      [C.yellow, C.white],
      [C.sky, C.white],
      [C.lilac, C.white],
      [C.red, C.white],
      [C.black, C.white],
    ],
    (a, b) => ({
      front:
        shape(FLARE, a) +
        stroke("M97 329Q150 347 203 329", b, 4) +
        stroke("M128 296L117 342M172 296L183 342", shade(a, 0.3), 2, 0.5),
    }),
  );

  add(
    "sneakers",
    "shoes",
    "Sneakers",
    "운동화",
    [
      [C.coral, C.white],
      [C.white, C.white],
      [C.pink, C.white],
      [C.mint, C.white],
      [C.blue, C.white],
      [C.black, C.white],
    ],
    (a, b) => ({
      front: both(
        shape(SHOE, a) +
          shape("M113 374C112 366 118 364 124 366L126 376z", tint(a, 0.6)) +
          shape(SOLE, b) +
          stroke("M128 362L139 365M126 368L138 371", tint(a, 0.75), 2.8),
      ),
    }),
  );

  add(
    "socks",
    "socks",
    "Ankle socks",
    "발목 양말",
    [
      [C.white, C.pink],
      [C.pink, C.white],
      [C.yellow, C.white],
      [C.sky, C.white],
    ],
    (a, b) => ({
      front: both(
        shape("M119 346H149L148 372H120z", a) + stroke("M120 351H148", b, 4),
      ),
    }),
  );

  // ----- Dock: Bori's sailor outfit -----

  add(
    "sailor-hat",
    "head",
    "Sailor hat",
    "선원 모자",
    [
      [C.white, C.navy, C.red],
      [C.white, C.sky, C.pink],
      [C.white, C.rose, C.gold],
      [C.navy, C.white, C.gold],
    ],
    (a, b, c) => ({
      covers: true,
      front: group(
        shape("M208 108L230 150L216 146L208 158L198 114z", b) +
          shape(
            "M86 104C74 70 108 52 150 52S226 70 214 104Q150 122 86 104z",
            a,
          ) +
          stroke(
            "M118 98Q112 76 124 62M182 98Q188 76 176 62",
            shade(a, 0.25),
            2,
            0.7,
          ) +
          shape("M84 98Q150 119 216 98L213 119Q150 140 87 119z", b) +
          heart(150, 119, 7, c, "#ffffff", 2),
        "rotate(-5 150 100)",
      ),
    }),
  );

  add(
    "sailor-skirt",
    "bottom",
    "Pleated skirt",
    "주름치마",
    [
      [C.navy, C.white],
      [C.sky, C.white],
      [C.rose, C.white],
      [C.white, C.navy],
    ],
    (a, b) => ({
      front:
        shape(PLEATS, a) +
        pleatLines(shade(a, 0.45)) +
        stroke("M94 326Q150 345 206 326", b, 3.6),
    }),
  );

  add(
    "sailor-top",
    "top",
    "Sailor top",
    "세일러복",
    [
      [C.white, C.navy, C.red],
      [C.white, C.sky, C.pink],
      [C.white, C.rose, C.gold],
      [C.navy, C.white, C.red],
    ],
    (a, b, c) => ({
      sleeve: shape(SHORT_SLEEVE, a) + stroke("M97 268Q106 277 117 277", b, 5),
      front:
        shape(TEE, a) +
        stroke("M107 298Q150 311 193 298", b, 4) +
        flat("M130 238L150 268L170 238Q150 250 130 238z", tint(b, 0.75)) +
        shape(
          "M125 236C130 246 141 254 150 270C159 254 170 246 175 236L188 246C184 264 168 274 150 286C132 274 116 264 112 246z",
          b,
        ) +
        stroke(
          "M118 248C123 260 136 268 150 278C164 268 177 260 182 248",
          a,
          2.4,
        ) +
        bow(150, 282, 21, c),
    }),
  );

  // ----- Village: Somi's hanbok -----

  add(
    "baessi",
    "head",
    "Hanbok hair ribbon",
    "배씨댕기",
    [
      [C.red, C.gold, C.mint],
      [C.rose, C.white, C.yellow],
      [C.lilac, C.gold, C.pink],
      [C.teal, C.gold, C.coral],
    ],
    (a, b, c) => ({
      front:
        stroke(
          "M72 146C82 112 116 99 150 99S218 112 228 146",
          shade(a, 0.42),
          11,
        ) +
        stroke("M72 146C82 112 116 99 150 99S218 112 228 146", a, 6.5) +
        both(circle(98, 114, 4, b) + circle(120, 104, 4, c)) +
        flower(150, 98, 20, c) +
        circle(150, 98, 8.5, a, b, 3) +
        circle(150, 98, 3.4, b),
    }),
  );

  add(
    "chima",
    "bottom",
    "Hanbok skirt",
    "한복 치마",
    [
      [C.rose, C.gold],
      [C.red, C.gold],
      [C.sky, C.white],
      [C.lilac, C.gold],
      [C.mint, C.gold],
      [C.navy, C.gold],
    ],
    (a, b) => ({ front: gownSkirt(a, b) }),
    { box: "66 252 168 138" },
  );

  add(
    "jeogori",
    "top",
    "Hanbok jacket",
    "저고리",
    [
      [C.lemon, C.white, C.rose],
      [C.pink, C.white, C.red],
      [C.mint, C.white, C.rose],
      [C.white, C.sky, C.blue],
      [C.lilac, C.white, C.purple],
    ],
    (a, b, c) => jeogori(a, b, c),
  );

  // ----- School: Kongi's uniform -----

  add(
    "backpack",
    "back",
    "School backpack",
    "책가방",
    [
      [C.red, C.yellow],
      [C.pink, C.white],
      [C.sky, C.yellow],
      [C.lilac, C.pink],
      [C.brown, C.straw],
    ],
    (a, b) => ({
      behind:
        shape(
          "M86 250Q86 224 112 224H188Q214 224 214 250V302Q214 318 200 318H100Q86 318 86 302z",
          a,
        ) +
        both(shape("M88 280H102V310H92Q86 310 86 302z", shade(a, 0.15))) +
        star(92, 262, 6, b),
      front: both(
        stroke("M133 239C124 256 122 280 124 304", shade(a, 0.42), 13) +
          stroke("M133 239C124 256 122 280 124 304", a, 8.5) +
          circle(124, 276, 3.6, b),
      ),
    }),
    { box: "72 212 156 118" },
  );

  add(
    "plaid-skirt",
    "bottom",
    "Plaid skirt",
    "체크무늬 치마",
    [
      [C.red, C.navy, C.cream],
      [C.navy, C.sky, C.white],
      [C.pink, C.rose, C.white],
      [C.green, C.navy, C.yellow],
      [C.brown, C.black, C.cream],
    ],
    (a, b, c) => ({
      front:
        shape(PLEATS, a) +
        stroke("M106 306Q150 319 194 306M99 322Q150 339 201 322", b, 5, 0.65) +
        both(stroke("M130 294L121 344M114 290L98 334", b, 5, 0.65)) +
        stroke("M103 314Q150 329 197 314", c, 1.8, 0.9) +
        both(stroke("M122 293L109 340M141 296L137 347", c, 1.8, 0.9)) +
        shape(PLEATS, "none", shade(a, 0.42)),
    }),
  );

  add(
    "cardigan",
    "top",
    "School cardigan",
    "카디건",
    [
      [C.cream, C.navy, C.red],
      [C.navy, C.white, C.red],
      [C.pink, C.white, C.navy],
      [C.mint, C.white, C.navy],
      [C.grey, C.white, C.purple],
    ],
    (a, b, c) => ({
      sleeve: shape(LONG_SLEEVE, a) + stroke("M86 276Q96 287 111 285", b, 4.5),
      front:
        shape("M127 236Q150 248 173 236L168 296H132z", C.white) +
        shape(
          "M127 236C112 239 109 251 108 263L103 313Q128 322 150 321L150 296C139 282 131 262 127 236z",
          a,
        ) +
        shape(
          "M173 236C188 239 191 251 192 263L197 313Q172 322 150 321L150 296C161 282 169 262 173 236z",
          a,
        ) +
        stroke(
          "M129 246C133 266 141 284 150 297C159 284 167 266 171 246",
          b,
          4,
        ) +
        stroke("M104 306Q126 314 148 314M196 306Q174 314 152 314", b, 4) +
        both(
          shape(
            "M128 236L150 247L139 260L126 246z",
            C.white,
            shade(C.white, 0.4),
          ),
        ) +
        bow(150, 253, 15, c, { tails: false }) +
        spots([[156, 304]], 2.6, b) +
        star(122, 282, 5, C.gold),
    }),
  );

  // ----- Clock tower: Nabi's night sky -----

  add(
    "moon-band",
    "head",
    "Moon headband",
    "달 머리띠",
    [
      [C.navy, C.yellow],
      [C.lilac, C.yellow],
      [C.pink, C.white],
      [C.black, C.silver],
    ],
    (a, b) => ({
      front:
        both(stroke("M104 94Q98 80 100 68", shade(a, 0.3), 3.4)) +
        both(star(100, 60, 11, b, shade(b, 0.4))) +
        band(a) +
        group(
          shape("M8 -30A30 30 0 1 0 26 14A24 24 0 0 1 8 -30z", b),
          "translate(146 62) rotate(-14)",
        ) +
        circle(142, 66, 2.4, shade(b, 0.4)) +
        both(star(76, 130, 4, b)),
    }),
  );

  add(
    "star-slippers",
    "shoes",
    "Star slippers",
    "별 슬리퍼",
    [
      [C.lilac, C.yellow],
      [C.navy, C.yellow],
      [C.pink, C.white],
      [C.mint, C.lemon],
    ],
    (a, b) => ({
      front: both(
        shape(
          "M109 378C104 362 116 354 130 354H146C152 360 152 372 150 380z",
          a,
        ) +
          shape(
            "M109 377H151Q152 387 144 387H118Q108 387 109 377z",
            tint(a, 0.5),
          ) +
          star(127, 366, 9, b, shade(b, 0.4)),
      ),
    }),
  );

  add(
    "night-dress",
    "dress",
    "Night sky dress",
    "밤하늘 원피스",
    [
      [C.navy, C.yellow, C.lilac],
      [C.purple, C.lemon, C.pink],
      [C.lilac, C.white, C.pink],
      [C.black, C.silver, C.purple],
    ],
    (a, b, c) => ({
      sleeve: shape(
        "M127 237C104 238 86 256 82 278Q100 290 118 282C122 271 127 263 131 257z",
        tint(a, 0.28),
      ),
      front:
        shape("M96 330Q150 350 204 330L212 352Q150 376 88 352z", c) +
        shape(GOWN, a) +
        stroke("M87 336Q150 357 213 336", tint(a, 0.35), 7) +
        shape("M113 278Q150 290 187 278L188 290Q150 302 112 290z", c) +
        stars(
          [
            [126, 262, 4.5],
            [170, 256, 4],
            [124, 312, 5.5],
            [152, 326, 4.5],
            [181, 314, 6],
            [106, 330, 4],
          ],
          b,
        ) +
        spots(
          [
            [142, 306],
            [164, 304],
            [136, 334],
            [196, 328],
            [150, 262],
          ],
          2,
          C.white,
        ) +
        stroke(NECKLINE, c, 5) +
        group(
          shape(
            "M3 -10A10 10 0 1 0 9 5A8 8 0 0 1 3 -10z",
            b,
            shade(b, 0.42),
            2,
          ),
          "translate(150 284)",
        ),
    }),
  );

  // ----- Stage: Hoya's idol outfit -----

  add(
    "star-shades",
    "face",
    "Star sunglasses",
    "별 선글라스",
    [
      [C.rose, "#7a4fb0"],
      [C.yellow, "#e07a3f"],
      [C.sky, C.navy],
      [C.black, "#55486a"],
    ],
    (a, b) => ({
      front: frames(
        (x) =>
          star(x, 168, 20, a, shade(a, 0.42)) +
          star(x, 168, 13, b) +
          stroke(`M${x - 6} 170L${x + 1} 161`, C.white, 3, 0.8),
        a,
      ),
    }),
  );

  add(
    "stage-boots",
    "shoes",
    "Stage boots",
    "무대 부츠",
    [
      [C.white, C.rose, C.gold],
      [C.pink, C.white, C.gold],
      [C.black, C.purple, C.silver],
      [C.silver, C.sky, C.white],
    ],
    (a, b, c) => ({
      front: both(
        shape("M116 328H151L149 372H112C110 362 116 356 118 350z", a) +
          shape("M109 370H152V380Q152 388 144 388H118Q109 388 109 380z", b) +
          shape("M115 326H152V336H116z", b) +
          star(134, 350, 6.5, c, shade(c, 0.42)),
      ),
    }),
    { box: "98 316 104 78" },
  );

  add(
    "idol-dress",
    "dress",
    "Stage outfit",
    "무대 의상",
    [
      [C.rose, C.lilac, C.gold],
      [C.purple, C.sky, C.silver],
      [C.black, C.rose, C.silver],
      [C.white, C.pink, C.gold],
      [C.red, C.black, C.gold],
    ],
    (a, b, c) => ({
      sleeve:
        shape(PUFF_SLEEVE, b) +
        stroke("M93 270Q104 282 118 277", c, 4.5) +
        sparkle(104, 256, 6),
      front:
        shape(
          "M108 304L94 338L108 334L118 346L130 338L141 350L150 341L159 350L170 338L182 346L192 334L206 338L192 304z",
          b,
        ) +
        shape(
          "M112 286L98 322L112 319L122 330L136 322L150 332L164 322L178 330L188 319L202 322L188 286z",
          a,
        ) +
        shape(
          "M127 236C113 240 111 252 111 264L113 288Q150 298 187 288L189 264C189 252 187 240 173 236L150 256z",
          a,
        ) +
        both(shape("M127 236L112 246L134 274L150 256z", c, shade(c, 0.42))) +
        shape("M111 282Q150 293 189 282L190 294Q150 305 110 294z", c) +
        star(150, 291, 9, C.white, shade(c, 0.42)) +
        sparkle(126, 270, 6) +
        sparkle(174, 268, 7) +
        sparkle(120, 306, 6) +
        sparkle(170, 308, 7) +
        sparkle(188, 330, 5),
    }),
  );

  // ----- Market: Dubu's strawberry set -----

  add(
    "strawberry-beret",
    "head",
    "Strawberry beret",
    "딸기 베레모",
    [
      [C.red, C.green],
      [C.pink, C.green],
      [C.white, C.pink],
      [C.purple, C.green],
    ],
    (a, b) => ({
      covers: true,
      front: group(
        shape(
          "M66 116C48 78 96 46 154 47C212 48 250 82 234 116C202 134 98 136 66 116z",
          a,
        ) +
          stroke("M84 84Q104 64 134 60", tint(a, 0.55), 7, 0.7) +
          seeds(
            [
              [96, 100],
              [122, 82],
              [126, 112],
              [152, 100],
              [178, 84],
              [182, 112],
              [208, 100],
            ],
            tint(C.yellow, 0.3),
          ) +
          stroke("M152 48Q150 36 158 28", shade(b, 0.42), 8.5) +
          stroke("M152 48Q150 36 158 28", b, 4.5) +
          shape(
            "M152 44C142 38 130 40 122 50C132 52 136 54 138 62C144 56 148 58 152 66C156 58 162 56 168 62C170 54 176 52 186 50C176 40 162 38 152 44z",
            b,
          ),
        "rotate(-6 150 100)",
      ),
    }),
  );

  add(
    "strawberry-milk",
    "hand",
    "Strawberry milk",
    "딸기 우유",
    [
      [C.pink, C.red, C.green],
      [C.brown, C.cream, C.brown],
      [C.lemon, C.yellow, C.green],
      [C.mint, C.green, C.green],
    ],
    (a, b, c) => ({
      held:
        stroke("M212 236L217 216L228 213", shade(b, 0.42), 7.5) +
        stroke("M212 236L217 216L228 213", tint(b, 0.35), 3.6) +
        shape("M186 252L194 234H220L228 252V294H186z", tint(a, 0.55)) +
        shape("M186 252H228V262H186z", a) +
        stroke("M194 234L200 252", shade(a, 0.35), 2) +
        heart(207, 276, 9.5, b, shade(b, 0.4), 2) +
        flat("M199 268Q207 262 215 268Q207 272 199 268z", c) +
        seeds([
          [204, 275],
          [210, 275],
          [207, 280],
        ]),
    }),
    { box: "168 204 78 98" },
  );

  add(
    "strawberry-dress",
    "dress",
    "Strawberry dress",
    "딸기 원피스",
    [
      [C.red, C.green, C.white],
      [C.pink, C.green, C.white],
      [C.white, C.green, C.pink],
      [C.purple, C.green, C.white],
    ],
    (a, b, c) => ({
      sleeve: shape(PUFF_SLEEVE, c) + stroke("M93 270Q104 282 118 277", a, 4),
      front:
        shape(
          "M90 338C96 350 106 350 112 344C118 354 130 354 136 347C142 357 158 357 164 347C170 354 182 354 188 344C194 350 204 350 210 338Q150 354 90 338z",
          C.white,
        ) +
        shape(GOWN, a) +
        seeds(
          [
            [130, 268],
            [150, 276],
            [170, 268],
            [122, 306],
            [142, 312],
            [162, 306],
            [182, 312],
            [108, 328],
            [130, 334],
            [152, 336],
            [174, 334],
            [195, 328],
          ],
          tint(C.yellow, 0.25),
        ) +
        shape("M112 282Q150 293 188 282L189 290Q150 302 111 290z", b) +
        shape(
          "M126 235C134 248 166 248 174 235C186 240 192 246 192 254C184 252 180 254 176 264C170 256 164 256 158 270C154 260 146 260 142 270C136 256 130 256 124 264C120 254 116 252 108 254C108 246 114 240 126 235z",
          b,
        ),
    }),
  );

  // ----- Lighthouse: Yuja's rainy day -----

  add(
    "rain-boots",
    "shoes",
    "Rain boots",
    "장화",
    [
      [C.yellow, C.coral],
      [C.pink, C.white],
      [C.sky, C.navy],
      [C.mint, C.yellow],
      [C.red, C.white],
    ],
    (a, b) => ({
      front: both(
        shape(
          "M116 338H152L150 374Q150 388 140 388H118Q108 388 110 376C112 366 117 362 117 352z",
          a,
        ) +
          shape("M114 336H153V346H115z", b) +
          stroke("M124 354Q121 368 118 374", tint(a, 0.7), 4, 0.8) +
          stroke("M111 381H150", shade(a, 0.3), 2.4, 0.7),
      ),
    }),
  );

  add(
    "umbrella",
    "hand",
    "Umbrella",
    "우산",
    [
      [C.sky, C.white, C.yellow],
      [C.pink, C.white, C.rose],
      [C.yellow, C.lemon, C.coral],
      [C.lilac, C.white, C.purple],
      [C.red, C.white, C.navy],
    ],
    (a, b, c) => {
      const [cx, cy, r] = [206, 112, 86];
      const wedges = Array.from({ length: 8 }, (_, i) => {
        const at = (turn, reach) => {
          const angle = (Math.PI * 2 * (i + turn)) / 8 - 0.5;
          return `${number(cx + reach * Math.cos(angle))} ${number(cy + reach * Math.sin(angle))}`;
        };
        return shape(
          `M${cx} ${cy}L${at(0, r)}Q${at(0.5, r * 0.94)} ${at(1, r)}z`,
          i % 2 ? b : a,
          shade(a, 0.42),
        );
      }).join("");
      return {
        behind:
          wedges +
          circle(cx, cy, 6, c, shade(c, 0.42)) +
          stroke(`M${cx} ${cy}L203 300`, shade(c, 0.42), 7.5),
        held:
          stroke(
            "M204 262L203 308Q203 322 214 322T225 310",
            shade(c, 0.42),
            8.5,
          ) + stroke("M204 262L203 308Q203 322 214 322T225 310", c, 4.5),
      };
    },
    { box: "114 20 184 310" },
  );

  add(
    "raincoat",
    "dress",
    "Raincoat",
    "비옷",
    [
      [C.yellow, C.coral],
      [C.pink, C.white],
      [C.sky, C.white],
      [C.mint, C.yellow],
      [C.lilac, C.white],
    ],
    (a, b) => ({
      sleeve:
        shape(LONG_SLEEVE, a) +
        stroke("M86 276Q96 287 111 285", shade(a, 0.2), 4.5),
      front:
        shape(
          "M127 236C112 239 109 251 107 264L92 338Q150 356 208 338L193 264C191 251 188 239 173 236C166 246 134 246 127 236z",
          a,
        ) +
        stroke("M150 250V346", shade(a, 0.35), 2.4) +
        shape(
          "M102 240C104 216 196 216 198 240C190 262 110 262 102 240z",
          shade(a, 0.08),
        ) +
        flat(
          "M116 236C122 222 178 222 184 236C176 248 124 248 116 236z",
          shade(a, 0.28),
        ) +
        both(
          shape("M108 304L134 308L132 328L103 324z", shade(a, 0.08)) +
            stroke("M107 310L133 314", b, 3),
        ) +
        spots(
          [
            [158, 270],
            [158, 290],
            [158, 310],
            [158, 330],
          ],
          4.4,
          b,
        ),
    }),
  );

  // ----- Bridge: Bomi's fairy outfit -----

  add(
    "flower-crown",
    "head",
    "Flower crown",
    "화관",
    [
      [C.pink, C.white, C.lilac],
      [C.yellow, C.white, C.coral],
      [C.sky, C.white, C.lilac],
      [C.red, C.pink, C.white],
    ],
    (a, b, c) => ({
      front:
        [
          [78, 136, 150],
          [98, 112, 200],
          [124, 98, 230],
          [176, 98, -50],
          [202, 112, -20],
          [222, 136, 30],
          [112, 116, 100],
          [188, 116, 80],
        ]
          .map(([x, y, angle]) => leaf(x, y, 18, angle))
          .join("") +
        [
          [82, 130, 12, c],
          [104, 110, 14, a],
          [218, 130, 12, c],
          [196, 110, 14, a],
          [127, 99, 13, b],
          [173, 99, 13, b],
          [150, 97, 18, a],
        ]
          .map(([x, y, r, color]) => flower(x, y, r, color))
          .join(""),
    }),
  );

  add(
    "fairy-wings",
    "back",
    "Fairy wings",
    "요정 날개",
    [
      [C.mint, C.lemon],
      [C.pink, C.white],
      [C.lilac, C.sky],
      [C.sky, C.white],
      [C.yellow, C.peach],
    ],
    (a, b) => ({
      behind: both(
        shape(
          "M142 266C128 210 72 160 34 176C4 192 20 254 62 268C94 278 124 274 142 270z",
          tint(a, 0.25),
          shade(a, 0.3),
        ) +
          shape(
            "M142 268C108 266 60 284 50 318C46 346 82 356 106 334C126 314 138 292 144 274z",
            tint(a, 0.45),
            shade(a, 0.3),
          ) +
          flat(
            "M130 254C112 220 74 188 50 194C34 202 44 236 70 248C94 258 116 258 130 258z",
            b,
            0.75,
          ) +
          flat(
            "M128 280C104 280 74 296 68 316C70 330 90 330 104 316C116 302 124 292 128 280z",
            b,
            0.75,
          ) +
          stroke(
            "M136 262C110 240 80 220 52 212M134 278C112 290 90 306 76 326",
            shade(a, 0.2),
            2,
            0.6,
          ) +
          sparkle(40, 196, 6) +
          sparkle(76, 340, 5),
      ),
    }),
    { box: "8 160 284 200" },
  );

  add(
    "petal-dress",
    "dress",
    "Petal dress",
    "꽃잎 원피스",
    [
      [C.pink, C.white, C.green],
      [C.lilac, C.white, C.green],
      [C.yellow, C.cream, C.green],
      [C.sky, C.white, C.teal],
      [C.coral, C.peach, C.green],
    ],
    (a, b, c) => ({
      sleeve: group(
        shape(
          "M128 238C108 232 90 246 88 268C102 268 118 268 131 258z",
          tint(a, 0.35),
        ),
      ),
      front:
        both(
          shape(
            "M118 288C96 306 82 330 88 350C106 350 124 332 132 296z",
            tint(a, 0.35),
          ) +
            shape(
              "M132 290C118 316 112 340 124 358C140 352 148 326 146 294z",
              tint(a, 0.2),
            ),
        ) +
        both(
          shape("M116 286C102 302 98 322 106 338C120 330 130 312 134 292z", a),
        ) +
        shape("M134 288C124 314 130 340 150 356C170 340 176 314 166 288z", a) +
        stroke(
          "M150 300V342M114 304Q108 318 110 328M186 304Q192 318 190 328",
          tint(a, 0.6),
          2.4,
          0.9,
        ) +
        shape(
          "M127 236C114 240 112 252 112 264L114 290Q150 302 186 290L188 264C188 252 186 240 173 236C166 250 134 250 127 236z",
          b,
        ) +
        both(leaf(150, 288, 34, 170, c) + leaf(148, 290, 24, 150, c)) +
        flower(150, 288, 12, a) +
        flower(128, 246, 9, a) +
        flower(172, 246, 9, a),
    }),
  );

  // ----- Park: Hodu's picnic outfit -----

  add(
    "straw-hat",
    "head",
    "Straw hat",
    "밀짚모자",
    [
      [C.straw, C.coral, C.white],
      [C.straw, C.sky, C.yellow],
      [C.cream, C.rose, C.pink],
      [C.straw, C.green, C.white],
    ],
    (a, b, c) => ({
      covers: true,
      front:
        shape(
          "M34 124C40 100 92 92 150 92S260 100 266 124C260 146 206 142 150 142S40 146 34 124z",
          a,
        ) +
        stroke(
          "M50 122C70 108 108 104 150 104S230 108 250 122",
          shade(a, 0.22),
          2.2,
          0.7,
        ) +
        shape("M92 118C86 66 114 46 150 46S214 66 208 118Q150 134 92 118z", a) +
        stroke(
          "M100 84Q150 98 200 84M110 64Q150 76 190 64",
          shade(a, 0.22),
          2.2,
          0.7,
        ) +
        shape("M91 100Q150 118 209 100L208 119Q150 136 92 119z", b) +
        flower(192, 112, 15, c),
    }),
    { box: "26 30 248 126" },
  );

  add(
    "picnic-basket",
    "hand",
    "Picnic basket",
    "소풍 바구니",
    [
      [C.brown, C.red],
      [C.straw, C.sky],
      [C.brown, C.mint],
      [C.straw, C.pink],
    ],
    (a, b) => ({
      held:
        stroke("M178 316C176 272 230 272 228 316", shade(a, 0.42), 9.5) +
        stroke("M178 316C176 272 230 272 228 316", a, 5) +
        circle(192, 308, 9, C.red, shade(C.red, 0.4)) +
        shape("M205 312Q210 290 224 296Q226 308 216 316z", C.straw) +
        shape("M170 312H236L228 350Q203 357 178 350z", a) +
        stroke(
          "M173 326Q203 334 233 326M176 338Q203 346 230 338",
          shade(a, 0.3),
          2.2,
          0.8,
        ) +
        stroke(
          "M188 316L191 351M203 317V354M218 316L215 351",
          shade(a, 0.3),
          2.2,
          0.5,
        ) +
        shape(
          "M168 310H238L232 322Q222 332 214 321Q203 334 192 321Q184 332 174 322z",
          b,
        ) +
        stroke(
          "M184 311V326M203 311V328M222 311V326M172 317H234",
          C.white,
          2.4,
          0.75,
        ),
    }),
    { box: "158 270 90 92" },
  );

  add(
    "overalls",
    "dress",
    "Overalls",
    "멜빵바지",
    [
      [C.denim, C.yellow, C.white],
      [C.coral, C.white, C.cream],
      [C.mint, C.pink, C.white],
      [C.lilac, C.lemon, C.white],
      [C.brown, C.cream, C.coral],
    ],
    (a, b, c) => ({
      sleeve:
        shape(SHORT_SLEEVE, b) +
        stroke("M104 252Q112 262 122 268M98 262Q108 272 118 275", c, 3.4),
      front:
        shape(TEE, b) +
        stroke("M112 260Q150 272 188 260M110 276H190", c, 3.6) +
        stroke(NECKLINE, c, 4.5) +
        both(
          stroke("M133 240L130 270", shade(a, 0.42), 13) +
            stroke("M133 240L130 270", a, 8.5),
        ) +
        shape(
          "M122 264H178L181 290H191L195 340Q172 349 153 342L150 322L147 342Q128 349 105 340L109 290H119z",
          a,
        ) +
        shape("M136 274H164V290Q150 298 136 290z", tint(a, 0.18)) +
        heart(150, 283, 6, c) +
        both(circle(130, 270, 4.2, C.gold, shade(C.gold, 0.42), 2)) +
        stroke(
          "M107 334Q128 342 146 336M193 334Q172 342 154 336",
          tint(a, 0.45),
          4,
        ) +
        stroke("M150 300V322", shade(a, 0.35), 2.2),
    }),
  );

  // ----- Library: Haechi's palace outfit -----

  add(
    "round-glasses",
    "face",
    "Round glasses",
    "동그란 안경",
    [[C.gold], [C.black], [C.rose], [C.sky], [C.brown]],
    (a) => ({
      front: frames(
        (x) =>
          circle(x, 169, 19, "#ffffff").replace("/>", ' opacity="0.28"/>') +
          circle(x, 169, 19, "none", shade(a, 0.42), 6.5) +
          circle(x, 169, 19, "none", a, 3.4),
        a,
      ),
    }),
  );

  add(
    "flower-shoes",
    "shoes",
    "Flower shoes",
    "꽃신",
    [
      [C.rose, C.white, C.yellow],
      [C.red, C.gold, C.pink],
      [C.sky, C.white, C.pink],
      [C.mint, C.white, C.coral],
    ],
    (a, b, c) => ({
      front: both(
        shape("M121 350H148L147 372H122z", C.white) +
          shape(
            "M106 370C104 362 112 360 118 366C128 370 138 364 149 362C152 372 151 382 148 386H122C110 386 107 380 106 370z",
            a,
          ) +
          stroke("M118 366C128 371 138 365 149 362", b, 4) +
          flower(126, 378, 7, c, b),
      ),
    }),
  );

  add(
    "dangui",
    "dress",
    "Princess hanbok",
    "당의",
    [
      [C.green, C.red, C.gold],
      [C.lilac, C.navy, C.gold],
      [C.pink, C.purple, C.gold],
      [C.sky, C.rose, C.white],
      [C.yellow, C.red, C.white],
    ],
    (a, b, c) => {
      const jacket = jeogori(a, C.white, b);
      const crest = (x, y, r) =>
        circle(x, y, r, "none", c, 2.4) + flower(x, y, r * 0.7, c, a, c);
      return {
        sleeve: jacket.sleeve + crest(103, 268, 6.5),
        front:
          gownSkirt(b, c) +
          shape(
            "M112 262C110 290 104 316 82 334C106 344 130 326 150 322C170 326 194 344 218 334C196 316 190 290 188 262z",
            a,
          ) +
          stroke(
            "M90 333C110 336 132 320 150 316C168 320 190 336 210 333",
            c,
            3.4,
          ) +
          crest(122, 306, 8) +
          crest(178, 306, 8) +
          jacket.front,
      };
    },
  );

  // ----- Prizes -----

  add(
    "grad-cap",
    "head",
    "Graduation cap",
    "학사모",
    [
      [C.black, C.gold],
      [C.navy, C.white],
      [C.purple, C.yellow],
      [C.rose, C.white],
    ],
    (a, b) => ({
      covers: true,
      front:
        shape("M90 88Q150 112 210 88L212 122Q150 146 88 122z", shade(a, 0.12)) +
        shape("M150 38L250 78L150 116L50 78z", a) +
        stroke("M150 48L228 78", tint(a, 0.25), 3, 0.6) +
        circle(150, 77, 5, b, shade(b, 0.42)) +
        stroke("M150 77Q196 84 224 92V118", shade(b, 0.42), 6) +
        stroke("M150 77Q196 84 224 92V118", b, 3) +
        shape("M218 116H230L233 142H215z", b),
    }),
    { box: "42 26 216 128" },
  );

  add(
    "star-wand",
    "hand",
    "Star wand",
    "별 요술봉",
    [
      [C.gold, C.pink, C.rose],
      [C.pink, C.white, C.lilac],
      [C.sky, C.white, C.yellow],
      [C.lilac, C.yellow, C.mint],
    ],
    (a, b, c) => ({
      held:
        stroke("M201 314L222 238", shade(b, 0.42), 10) +
        stroke("M201 314L222 238", b, 5.5) +
        bow(221, 246, 18, c) +
        star(227, 214, 24, a, shade(a, 0.42)) +
        stroke("M218 212L224 203", C.white, 4, 0.8) +
        sparkle(256, 198, 8, a) +
        sparkle(250, 240, 6, c),
    }),
    { box: "182 178 88 144" },
  );

  add(
    "gold-crown",
    "head",
    "Golden crown",
    "금관",
    [
      [C.gold, C.green],
      [C.silver, C.sky],
      [C.gold, C.rose],
    ],
    (a, b) => {
      const line = shade(a, 0.45);
      const branch = (x, top, foot, reach) =>
        `M${x} ${foot}V${top}M${x - reach} ${top + 8}V${top + 18}H${x + reach}V${top + 8}M${x - reach} ${top + 28}V${top + 38}H${x + reach}V${top + 28}`;
      const trees =
        branch(150, 18, 104, 15) +
        branch(108, 34, 104, 12) +
        branch(192, 34, 104, 12);
      const jade = (x, y) => circle(x, y, 4.4, b, shade(b, 0.4), 2);
      return {
        front:
          stroke(trees, line, 11) +
          stroke(trees, a, 6) +
          jade(150, 16) +
          both(jade(108, 32) + jade(135, 26) + jade(96, 42)) +
          shape("M76 112Q150 92 224 112L220 134Q150 116 80 134z", a, line) +
          stroke("M84 118Q150 100 216 118", tint(a, 0.6), 2.6) +
          [90, 110, 130, 150, 170, 190, 210]
            .map((x) => jade(x, 124 - 14 * (1 - ((x - 150) / 74) ** 2)))
            .join("") +
          both(
            stroke("M82 134V168", line, 2.4) +
              circle(82, 146, 3.4, a, line, 2) +
              circle(82, 157, 3.4, a, line, 2) +
              circle(82, 170, 5, b, shade(b, 0.4), 2),
          ),
      };
    },
    { box: "56 4 188 178" },
  );

  // ----- Shop: hats and hair -----

  add(
    "big-bow",
    "head",
    "Big bow headband",
    "왕리본 머리띠",
    [[C.pink], [C.red], [C.black], [C.sky], [C.lilac], [C.yellow]],
    (a) => ({
      front: band(shade(a, 0.08), 7) + bow(150, 76, 46, a, { tails: false }),
    }),
    { price: 120 },
  );

  add(
    "cat-ears",
    "head",
    "Cat ear headband",
    "고양이 머리띠",
    [
      [C.black, C.pink],
      [C.white, C.pink],
      [C.brown, C.peach],
      [C.lilac, C.white],
    ],
    (a, b) => ({
      front:
        both(
          shape("M84 104L86 44Q92 34 102 44L134 82z", a) +
            flat("M94 88L96 58L116 80z", b),
        ) + band(a, 7),
    }),
    { price: 150 },
  );

  add(
    "bucket-hat",
    "head",
    "Bucket hat",
    "벙거지 모자",
    [
      [C.lilac, C.yellow],
      [C.pink, C.white],
      [C.mint, C.yellow],
      [C.denim, C.white],
      [C.black, C.pink],
    ],
    (a, b) => ({
      covers: true,
      front:
        shape("M90 104C92 62 116 50 150 50S208 62 210 104Q150 120 90 104z", a) +
        shape("M90 98Q150 116 210 98L236 130Q150 156 64 130z", a) +
        stroke(
          "M84 110Q150 129 216 110M76 121Q150 142 224 121",
          tint(a, 0.45),
          2.4,
          0.9,
        ) +
        flower(150, 82, 17, b, C.coral),
    }),
    { price: 160 },
  );

  add(
    "pom-hat",
    "head",
    "Pom-pom hat",
    "털모자",
    [
      [C.coral, C.white],
      [C.sky, C.white],
      [C.pink, C.cream],
      [C.green, C.white],
      [C.lilac, C.white],
    ],
    (a, b) => ({
      covers: true,
      front:
        circle(150, 38, 21, b, shade(b, 0.32)) +
        stroke(
          "M140 32Q146 26 152 30M150 46Q158 46 162 38",
          shade(b, 0.25),
          2.4,
          0.8,
        ) +
        shape("M74 122C68 74 106 50 150 50S232 74 226 122Q150 138 74 122z", a) +
        stroke(
          "M88 92L98 82L108 92L118 82L128 92L138 82L148 92L158 82L168 92L178 82L188 92L198 82L208 92",
          b,
          4.5,
        ) +
        shape("M70 112Q150 134 230 112L230 134Q150 158 70 134z", b) +
        stroke(
          "M90 120V140M110 125V145M130 128V148M150 129V149M170 128V148M190 125V145M210 120V140",
          shade(b, 0.2),
          2.4,
          0.8,
        ),
    }),
    { price: 180 },
  );

  add(
    "bunny-hat",
    "head",
    "Bunny hat",
    "토끼 모자",
    [
      [C.white, C.pink],
      [C.pink, C.rose],
      [C.lilac, C.pink],
      [C.cream, C.brown],
    ],
    (a, b) => ({
      covers: true,
      behind: shape(
        "M58 170C48 96 92 58 150 58S252 96 242 170C240 212 212 234 150 234S60 212 58 170z",
        shade(a, 0.1),
      ),
      front:
        both(
          shape("M104 80C82 44 84 4 104 0C126 0 134 40 130 72z", a) +
            flat("M110 66C98 44 98 18 106 14C118 16 122 42 120 64z", b),
        ) +
        shape(
          "M64 158C52 92 96 56 150 56S248 92 236 158C228 134 214 120 196 112Q150 102 104 112C86 120 72 134 64 158z",
          a,
        ) +
        stroke("M86 92Q104 74 128 68", C.white, 6, 0.8) +
        both(
          shape(
            "M66 142C52 172 52 210 58 238C62 252 84 252 88 238C84 206 80 178 82 146z",
            a,
          ) +
            oval(73, 236, 6.5, 5.5, b) +
            spots(
              [
                [65, 227],
                [73, 224],
                [81, 227],
              ],
              2.6,
              b,
            ),
        ),
    }),
    { price: 260, box: "36 -8 228 264" },
  );

  add(
    "tiara",
    "head",
    "Tiara",
    "티아라",
    [
      [C.gold, C.pink],
      [C.silver, C.sky],
      [C.gold, C.lilac],
      [C.silver, C.rose],
    ],
    (a, b) => ({
      front:
        shape(
          "M88 122L84 88L106 98L118 66L136 88L150 50L164 88L182 66L194 98L216 88L212 122Q150 98 88 122z",
          a,
        ) +
        stroke("M96 112Q150 92 204 112", tint(a, 0.65), 2.6) +
        heart(150, 82, 9, b, shade(b, 0.4), 2) +
        both(
          circle(118, 68, 5, b, shade(b, 0.4), 2) +
            circle(84, 88, 4.4, b, shade(b, 0.4), 2) +
            circle(122, 95, 4, b, shade(b, 0.4), 2),
        ) +
        circle(150, 48, 5.5, b, shade(b, 0.4), 2),
    }),
    { price: 280 },
  );

  add(
    "hair-clips",
    "head",
    "Cute hair clips",
    "머리핀",
    [
      [C.pink, C.yellow, C.sky],
      [C.red, C.white, C.green],
      [C.lilac, C.mint, C.pink],
      [C.yellow, C.coral, C.white],
    ],
    (a, b, c) => ({
      front:
        flower(92, 124, 15, a) +
        star(112, 106, 8.5, b, shade(b, 0.4)) +
        stroke("M194 106L212 122", shade(c, 0.42), 10) +
        stroke("M194 106L212 122", c, 5.5) +
        heart(214, 140, 9, a, shade(a, 0.4), 2.2),
    }),
    { price: 80, box: "68 84 164 78" },
  );

  // ----- Shop: glasses and stickers -----

  add(
    "heart-shades",
    "face",
    "Heart sunglasses",
    "하트 선글라스",
    [
      [C.red, "#ff9fb4"],
      [C.pink, "#c65a92"],
      [C.white, C.pink],
      [C.black, "#6d5a82"],
    ],
    (a, b) => ({
      front: frames(
        (x) =>
          heart(x, 169, 20, a, shade(a, 0.42)) +
          heart(x, 169, 14, b) +
          stroke(`M${x - 9} 163Q${x - 7} 159 ${x - 3} 160`, C.white, 3, 0.8),
        a,
      ),
    }),
    { price: 120 },
  );

  add(
    "face-stickers",
    "face",
    "Star stickers",
    "별 스티커",
    [
      [C.yellow, C.pink],
      [C.rose, C.white],
      [C.sky, C.yellow],
      [C.silver, C.lilac],
    ],
    (a, b) => ({
      front:
        star(96, 180, 5.5, a) +
        star(108, 190, 3.6, b) +
        star(90, 194, 3.4, b) +
        star(204, 180, 5.5, a) +
        star(192, 190, 3.6, b) +
        star(210, 194, 3.4, b),
    }),
    { price: 60, box: "82 160 136 48" },
  );

  // ----- Shop: tops -----

  add(
    "striped-tee",
    "top",
    "Striped T-shirt",
    "줄무늬 티셔츠",
    [
      [C.white, C.navy],
      [C.white, C.red],
      [C.lemon, C.coral],
      [C.pink, C.rose],
      [C.mint, C.white],
    ],
    (a, b) => ({
      sleeve:
        shape(LONG_SLEEVE, a) +
        stroke(
          "M108 252Q115 262 124 266M99 264Q107 274 118 278M92 277Q101 287 113 289",
          b,
          4,
        ),
      front:
        shape(TEE, a) +
        stroke(
          "M113 256Q150 268 187 256M111 270Q150 282 189 270M110 284Q150 296 190 284M108 298Q150 310 192 298",
          b,
          4,
        ) +
        stroke(NECKLINE, b, 4.5),
    }),
    { price: 90 },
  );

  add(
    "hoodie",
    "top",
    "Hoodie",
    "후드티",
    [
      [C.lilac, C.white],
      [C.pink, C.white],
      [C.grey, C.coral],
      [C.mint, C.yellow],
      [C.black, C.lilac],
      [C.yellow, C.white],
    ],
    (a, b) => ({
      sleeve:
        shape(LONG_SLEEVE, a) +
        shape(
          "M83 281C85 291 98 297 109 294L112 285C101 287 92 283 88 273z",
          shade(a, 0.14),
        ),
      front:
        shape(
          "M127 236C111 239 107 251 106 263L101 312Q150 327 199 312L194 263C193 251 189 239 173 236z",
          a,
        ) +
        shape(
          "M102 303Q150 318 198 303L199 314Q150 330 101 314z",
          shade(a, 0.14),
        ) +
        shape("M124 284H176L182 304Q150 313 118 304z", shade(a, 0.08)) +
        shape(
          "M108 242C108 220 192 220 192 242C186 266 114 266 108 242z",
          shade(a, 0.08),
        ) +
        flat(
          "M122 238C128 226 172 226 178 238C170 250 130 250 122 238z",
          shade(a, 0.32),
        ) +
        both(stroke("M140 256V278", b, 3.6) + circle(140, 280, 3, b)),
    }),
    { price: 160 },
  );

  add(
    "blouse",
    "top",
    "Ruffle blouse",
    "블라우스",
    [
      [C.white, C.pink],
      [C.pink, C.white],
      [C.lemon, C.white],
      [C.sky, C.white],
      [C.lilac, C.white],
    ],
    (a, b) => ({
      sleeve: shape(PUFF_SLEEVE, a) + stroke("M93 270Q104 282 118 277", b, 4.5),
      front:
        shape(TEE, a) +
        stroke("M150 262V306", shade(a, 0.3), 2.2) +
        spots(
          [
            [150, 274],
            [150, 288],
            [150, 302],
          ],
          3,
          b,
        ) +
        shape(
          "M124 234C134 250 166 250 176 234C190 238 196 248 192 258C186 264 180 258 176 262C172 270 164 266 160 268C156 276 144 276 140 268C136 266 128 270 124 262C120 258 114 264 108 258C104 248 110 238 124 234z",
          tint(b, 0.2),
        ),
    }),
    { price: 140 },
  );

  add(
    "heart-sweater",
    "top",
    "Heart sweater",
    "하트 스웨터",
    [
      [C.cream, C.red],
      [C.pink, C.white],
      [C.red, C.white],
      [C.navy, C.pink],
      [C.mint, C.rose],
    ],
    (a, b) => ({
      sleeve:
        shape(LONG_SLEEVE, a) +
        shape(
          "M83 281C85 291 98 297 109 294L112 285C101 287 92 283 88 273z",
          b,
        ),
      front:
        shape(
          "M127 236C111 239 107 251 106 263L102 308Q150 322 198 308L194 263C193 251 189 239 173 236z",
          a,
        ) +
        shape("M102 299Q150 313 198 299L199 311Q150 326 101 311z", b) +
        shape("M124 236C130 226 170 226 176 236C168 252 132 252 124 236z", b) +
        heart(150, 277, 17, b, shade(b, 0.35), 2.2) +
        stroke(
          "M124 268l4 4 4-4M168 268l4 4 4-4M120 286l4 4 4-4M172 286l4 4 4-4",
          shade(a, 0.22),
          2.2,
          0.8,
        ),
    }),
    { price: 170 },
  );

  add(
    "varsity",
    "top",
    "Varsity jacket",
    "야구 점퍼",
    [
      [C.navy, C.white, C.yellow],
      [C.rose, C.white, C.lemon],
      [C.green, C.cream, C.white],
      [C.purple, C.lilac, C.white],
      [C.black, C.red, C.white],
    ],
    (a, b, c) => ({
      sleeve:
        shape(LONG_SLEEVE, b) +
        shape(
          "M83 281C85 291 98 297 109 294L112 285C101 287 92 283 88 273z",
          a,
        ),
      front:
        shape("M127 236Q150 248 173 236L166 312H134z", C.white) +
        shape(
          "M127 236C111 239 107 251 106 263L102 312Q124 320 142 320L142 250Q132 246 127 236z",
          a,
        ) +
        shape(
          "M173 236C189 239 193 251 194 263L198 312Q176 320 158 320L158 250Q168 246 173 236z",
          a,
        ) +
        stroke("M103 306Q124 314 141 314M197 306Q176 314 159 314", c, 3.6) +
        stroke("M128 239Q134 250 142 253M172 239Q166 250 158 253", c, 4) +
        spots(
          [
            [138, 268],
            [138, 284],
            [138, 300],
          ],
          2.6,
          c,
        ) +
        star(177, 276, 8, c),
    }),
    { price: 220 },
  );

  add(
    "rainbow-jeogori",
    "top",
    "Rainbow hanbok jacket",
    "색동저고리",
    [
      [C.pink, C.red],
      [C.lemon, C.rose],
      [C.white, C.blue],
    ],
    (a, b) => {
      const jacket = jeogori(a, C.white, b);
      const stripes = [C.red, C.yellow, C.green, C.sky, C.lilac];
      const curve = (points) => (t) =>
        [0, 1]
          .map((axis) => {
            const [p, q, u, v] = points.map((point) => point[axis]);
            const s = 1 - t;
            return number(
              s ** 3 * p + 3 * s * s * t * q + 3 * s * t * t * u + t ** 3 * v,
            );
          })
          .join(" ");
      const sleeveEdge = {
        top: curve([
          [128, 238],
          [104, 243],
          [82, 263],
          [73, 280],
        ]),
        bottom: curve([
          [134, 262],
          [125, 274],
          [117, 286],
          [110, 295],
        ]),
      };
      return {
        ...jacket,
        sleeve:
          jacket.sleeve +
          stripes
            .map((color, i) => {
              const [from, to] = [0.16 + i * 0.145, 0.305 + i * 0.145];
              const corners = [
                sleeveEdge.top(from),
                sleeveEdge.top(to),
                sleeveEdge.bottom(to),
                sleeveEdge.bottom(from),
              ];
              return flat(`M${corners.join("L")}z`, color);
            })
            .join("") +
          stroke(HANBOK_SLEEVE, shade(a, 0.42)),
      };
    },
    { price: 300 },
  );

  // ----- Shop: skirts and pants -----

  add(
    "jeans",
    "bottom",
    "Jeans",
    "청바지",
    [
      [C.denim, C.gold],
      [C.sky, C.white],
      [C.navy, C.gold],
      [C.black, C.silver],
      [C.white, C.grey],
    ],
    (a, b) => ({
      front:
        shape(PANTS, a) +
        stroke("M150 299V318", shade(a, 0.35), 2.4) +
        stroke("M118 298Q122 312 134 310M182 298Q178 312 166 310", b, 2.2) +
        shape(
          "M112 354Q130 361 147 355L146 367Q130 373 113 367z",
          tint(a, 0.4),
        ) +
        shape(
          "M188 354Q170 361 153 355L154 367Q170 373 187 367z",
          tint(a, 0.4),
        ) +
        both(heart(128, 334, 6.5, tint(a, 0.55))),
    }),
    { price: 130 },
  );

  add(
    "wide-pants",
    "bottom",
    "Wide pants",
    "통바지",
    [
      [C.cream, C.brown],
      [C.black, C.white],
      [C.pink, C.white],
      [C.lilac, C.white],
      [C.green, C.cream],
    ],
    (a, b) => ({
      front:
        shape(
          "M110 290Q150 302 190 290L204 370Q180 379 154 371L150 320L146 371Q120 379 96 370z",
          a,
        ) +
        shape("M110 289Q150 301 190 289L191 299Q150 311 109 299z", b) +
        stroke("M124 312L116 370M176 312L184 370", shade(a, 0.28), 2.2, 0.7),
    }),
    { price: 130 },
  );

  add(
    "tutu",
    "bottom",
    "Tutu",
    "발레 치마",
    [
      [C.pink, C.rose],
      [C.white, C.sky],
      [C.lilac, C.purple],
      [C.mint, C.teal],
      [C.black, C.purple],
    ],
    (a, b) => {
      const frill = (y, reach, dip, color) => {
        const left = 150 - reach;
        const step = (reach * 2) / 8;
        const scallops = Array.from({ length: 8 }, (_, i) => {
          const middle = (x) => y + dip * (1 - ((x - 150) / reach) ** 2);
          const from = left + step * i;
          return `Q${number(from + step / 2)} ${number(middle(from + step / 2) + 11)} ${number(from + step)} ${number(middle(from + step))}`;
        }).join("");
        return shape(`M116 288L${left} ${y}${scallops}L184 288z`, color);
      };
      return {
        front:
          frill(332, 74, 14, tint(a, 0.55)) +
          frill(320, 66, 13, tint(a, 0.25)) +
          frill(308, 56, 12, a) +
          shape("M112 284Q150 295 188 284L189 295Q150 306 111 295z", b) +
          sparkle(108, 326, 5) +
          sparkle(150, 336, 6) +
          sparkle(194, 324, 5),
      };
    },
    { price: 200 },
  );

  // ----- Shop: dresses -----

  add(
    "pajamas",
    "dress",
    "Cloud pajamas",
    "구름 잠옷",
    [
      [C.sky, C.white],
      [C.pink, C.white],
      [C.lilac, C.lemon],
      [C.mint, C.white],
    ],
    (a, b) => {
      const cloud = (x, y) =>
        circle(x - 6, y, 4.5, b) +
        circle(x + 6, y, 4.5, b) +
        circle(x, y - 3, 6, b);
      return {
        sleeve:
          shape(LONG_SLEEVE, a) +
          stroke("M86 276Q96 287 111 285", b, 4.5) +
          cloud(108, 266),
        front:
          shape(PANTS, a) +
          both(cloud(130, 340)) +
          stroke("M114 360Q130 366 146 361M186 360Q170 366 154 361", b, 4.5) +
          shape(
            "M127 236C113 239 110 251 109 263L104 315Q150 330 196 315L191 263C190 251 187 239 173 236L150 258z",
            a,
          ) +
          stroke("M127 237L150 259L173 237", b, 5) +
          stroke("M150 260V320", shade(a, 0.3), 2.2) +
          spots(
            [
              [156, 272],
              [156, 288],
              [156, 304],
            ],
            3.2,
            b,
          ) +
          cloud(128, 290) +
          cloud(177, 296),
      };
    },
    { price: 180 },
  );

  add(
    "mermaid-dress",
    "dress",
    "Mermaid dress",
    "인어 드레스",
    [
      [C.teal, C.lilac, C.pink],
      [C.lilac, C.sky, C.yellow],
      [C.rose, C.peach, C.white],
      [C.blue, C.mint, C.lemon],
    ],
    (a, b, c) => ({
      hidesLegs: true,
      sleeve: shape(
        "M128 237C108 236 92 250 88 270Q102 282 118 279C121 270 127 263 134 259",
        tint(b, 0.35),
      ),
      front:
        both(
          shape("M148 348C120 344 88 354 74 376C100 394 136 388 150 368z", b) +
            stroke(
              "M138 358Q112 362 92 376M142 366Q124 374 108 382",
              shade(b, 0.28),
              2.2,
              0.7,
            ),
        ) +
        shape(
          "M127 236C113 240 111 252 111 264L112 286C114 314 128 338 138 360Q150 368 162 360C172 338 186 314 188 286L189 264C189 252 187 240 173 236C166 248 134 248 127 236z",
          a,
        ) +
        [
          [126, 294],
          [150, 298],
          [174, 294],
          [138, 310],
          [162, 310],
          [130, 324],
          [150, 327],
          [170, 324],
          [142, 341],
          [158, 341],
        ]
          .map(([x, y]) =>
            stroke(
              `M${x - 8} ${y - 4}Q${x} ${y + 7} ${x + 8} ${y - 4}`,
              tint(a, 0.5),
              2.6,
            ),
          )
          .join("") +
        shape(
          "M111 272C124 284 138 280 150 270C162 280 176 284 189 272L188 284C174 294 160 290 150 281C140 290 126 294 112 284z",
          c,
        ) +
        shape(
          "M150 268C138 266 132 256 136 246C144 242 156 242 164 246C168 256 162 266 150 268z",
          c,
        ) +
        stroke(
          "M150 266V245M144 264L140 247M156 264L160 247",
          shade(c, 0.3),
          2,
          0.7,
        ) +
        circle(150, 268, 4.6, C.white, shade(C.white, 0.35)) +
        sparkle(124, 340, 6) +
        sparkle(184, 312, 6),
    }),
    { price: 380 },
  );

  add(
    "ball-gown",
    "dress",
    "Ball gown",
    "공주 드레스",
    [
      [C.pink, C.white, C.rose],
      [C.sky, C.white, C.blue],
      [C.yellow, C.cream, C.coral],
      [C.lilac, C.white, C.purple],
      [C.mint, C.white, C.teal],
    ],
    (a, b, c) => ({
      sleeve: shape(PUFF_SLEEVE, tint(a, 0.35)),
      front:
        shape(
          "M116 284C88 300 62 338 58 372Q76 386 94 376Q112 390 132 380Q150 392 168 380Q188 390 206 376Q224 386 242 372C238 338 212 300 184 284Q150 296 116 284z",
          a,
        ) +
        shape(
          "M150 290C130 306 116 344 116 384Q124 386 132 380Q150 392 168 380Q176 386 184 384C184 344 170 306 150 290z",
          b,
        ) +
        stroke(
          "M124 300C100 318 84 348 80 378M176 300C200 318 216 348 220 378",
          tint(a, 0.55),
          3,
          0.9,
        ) +
        both(bow(98, 336, 15, c, { tails: false })) +
        shape(
          "M127 238C114 241 112 252 112 264L115 288Q150 300 185 288L188 264C188 252 186 241 173 238Q164 256 150 252Q136 256 127 238z",
          a,
        ) +
        stroke(
          "M140 260L160 270M160 260L140 270M140 274L160 284M160 274L140 284",
          b,
          2.6,
        ) +
        bow(150, 290, 24, c),
    }),
    { price: 450, box: "46 224 208 172" },
  );

  // ----- Shop: socks -----

  add(
    "frill-socks",
    "socks",
    "Lace socks",
    "레이스 양말",
    [
      [C.white, C.pink],
      [C.pink, C.white],
      [C.lilac, C.white],
      [C.black, C.white],
    ],
    (a, b) => ({
      front: both(
        shape("M120 340H149L148 372H121z", a) +
          shape(
            "M114 336H154Q155 344 149 345Q145 351 139 346Q134 352 129 346Q123 351 119 345Q113 344 114 336z",
            tint(b, 0.35),
          ),
      ),
    }),
    { price: 70 },
  );

  add(
    "striped-socks",
    "socks",
    "Striped knee socks",
    "줄무늬 양말",
    [
      [C.pink, C.white],
      [C.red, C.white],
      [C.lilac, C.yellow],
      [C.mint, C.coral],
      [C.black, C.lilac],
    ],
    (a, b) => ({
      front: both(
        shape("M119 326H149L147 372H121z", a) +
          stroke("M121 336H147M122 347H147M122 358H146", b, 5),
      ),
    }),
    { price: 90 },
  );

  add(
    "leg-warmers",
    "socks",
    "Leg warmers",
    "발토시",
    [
      [C.lilac, C.pink],
      [C.yellow, C.coral],
      [C.pink, C.white],
      [C.grey, C.white],
    ],
    (a, b) => ({
      front: both(
        shape("M116 332Q134 338 152 332L154 358Q155 370 134 370T113 358z", a) +
          stroke(
            "M124 338L122 364M134 339V367M144 338L146 364",
            shade(a, 0.22),
            2.4,
            0.8,
          ) +
          stroke("M117 335Q134 341 151 335", b, 4.5),
      ),
    }),
    { price: 90 },
  );

  // ----- Shop: shoes -----

  add(
    "mary-janes",
    "shoes",
    "Dress shoes",
    "구두",
    [
      [C.black, C.white],
      [C.red, C.white],
      [C.pink, C.white],
      [C.brown, C.cream],
      [C.white, C.pink],
    ],
    (a, b) => ({
      front: both(
        shape(
          "M112 380C108 368 116 363 124 366C132 370 140 366 148 362C152 370 151 380 149 387H120Q113 387 112 380z",
          a,
        ) +
          stroke("M121 359Q134 365 148 359", shade(a, 0.42), 8) +
          stroke("M121 359Q134 365 148 359", a, 4.5) +
          circle(126, 361, 3.2, b, shade(a, 0.42), 1.8) +
          stroke("M118 374Q120 370 124 371", tint(a, 0.75), 3, 0.9),
      ),
    }),
    { price: 110 },
  );

  add(
    "ballet-shoes",
    "shoes",
    "Ballet shoes",
    "발레 슈즈",
    [
      [C.pink, C.white],
      [C.white, C.pink],
      [C.lilac, C.white],
      [C.black, C.pink],
    ],
    (a, b) => ({
      front: both(
        stroke(
          "M120 338L148 350M148 338L120 350M121 350L147 362M147 350L121 362",
          shade(a, 0.3),
          5.5,
        ) +
          stroke(
            "M120 338L148 350M148 338L120 350M121 350L147 362M147 350L121 362",
            a,
            3,
          ) +
          shape(
            "M112 380C109 370 116 365 124 368C132 372 140 368 148 364C152 372 151 381 149 387H120Q113 387 112 380z",
            a,
          ) +
          bow(127, 371, 8, b, { tails: false }),
      ),
    }),
    { price: 140 },
  );

  add(
    "bunny-slippers",
    "shoes",
    "Bunny slippers",
    "토끼 슬리퍼",
    [
      [C.white, C.pink],
      [C.pink, C.rose],
      [C.brown, C.peach],
      [C.lilac, C.pink],
    ],
    (a, b) => ({
      front: both(
        shape("M116 362C108 346 112 334 118 334C125 336 125 350 124 360z", a) +
          shape(
            "M130 360C128 344 134 332 140 336C144 342 140 354 136 362z",
            a,
          ) +
          shape(
            "M105 376C104 362 116 356 128 356S152 362 152 376Q152 388 140 388H117Q105 388 105 376z",
            a,
          ) +
          circle(119, 371, 2.6, C.black) +
          circle(136, 371, 2.6, C.black) +
          oval(127.5, 376, 3.4, 2.6, b),
      ),
    }),
    { price: 150 },
  );

  // ----- Shop: bags, capes and wings -----

  add(
    "heart-bag",
    "back",
    "Heart bag",
    "하트 가방",
    [
      [C.red, C.gold],
      [C.pink, C.gold],
      [C.lilac, C.silver],
      [C.white, C.pink],
      [C.black, C.gold],
    ],
    (a, b) => ({
      front:
        stroke("M171 239C160 268 140 292 124 306", shade(a, 0.42), 7.5) +
        stroke("M171 239C160 268 140 292 124 306", b, 4) +
        heart(125, 318, 20, a, shade(a, 0.42)) +
        stroke("M111 308Q113 303 118 303", tint(a, 0.7), 3.4, 0.9) +
        circle(125, 314, 4, b, shade(b, 0.42), 2),
    }),
    { price: 160, box: "94 232 88 110" },
  );

  add(
    "cape",
    "back",
    "Magic cape",
    "망토",
    [
      [C.purple, C.yellow, C.lilac],
      [C.red, C.white, C.pink],
      [C.navy, C.silver, C.sky],
      [C.pink, C.white, C.lemon],
    ],
    (a, b, c) => ({
      behind:
        shape(
          "M122 238C92 276 72 330 62 368Q84 380 106 370Q128 384 150 372Q172 384 194 370Q216 380 238 368C228 330 208 276 178 238z",
          a,
        ) +
        stars(
          [
            [82, 346, 5],
            [218, 346, 5],
            [94, 312, 4],
            [206, 312, 4],
          ],
          b,
        ),
      front:
        shape(
          "M122 234C130 248 170 248 178 234C186 240 188 246 186 250C174 262 126 262 114 250C112 246 114 240 122 234z",
          c,
        ) + star(150, 254, 8.5, b, shade(b, 0.42)),
    }),
    { price: 240, box: "50 226 200 164" },
  );

  add(
    "angel-wings",
    "back",
    "Angel wings",
    "천사 날개",
    [
      [C.white, C.sky],
      [C.white, C.pink],
      [C.lilac, C.white],
      [C.black, C.purple],
    ],
    (a, b) => ({
      behind: both(
        shape(
          "M140 262C128 218 92 180 46 176C24 176 14 194 24 212C14 218 14 236 30 244C24 254 32 270 50 270C50 284 66 292 82 284C92 296 116 296 140 276z",
          a,
          shade(a === C.white ? C.sky : a, 0.35),
        ) +
          stroke(
            "M34 212C58 210 84 222 104 238M40 244C64 240 88 246 108 256M58 270C76 264 96 264 116 268",
            tint(b, 0.1),
            3.4,
            0.9,
          ),
      ),
    }),
    { price: 320, box: "8 164 284 138" },
  );

  // ----- Shop: necklaces and scarves -----

  add(
    "scarf",
    "neck",
    "Warm scarf",
    "목도리",
    [
      [C.red, C.white],
      [C.sky, C.white],
      [C.pink, C.rose],
      [C.yellow, C.coral],
      [C.green, C.cream],
    ],
    (a, b) => ({
      front:
        shape("M160 250L166 306H186L184 246z", a) +
        stroke("M165 284L185 283M166 296L186 295", b, 4.5) +
        stroke("M169 307V313M176 307V313M183 307V313", shade(a, 0.3), 2.6) +
        shape(
          "M114 236C116 224 184 224 186 236C192 250 186 260 174 262Q150 270 126 262C114 260 108 250 114 236z",
          a,
        ) +
        stroke("M130 238L126 260M148 242V265M168 240L172 261", b, 4.5),
    }),
    { price: 110 },
  );

  add(
    "pearls",
    "neck",
    "Pearl necklace",
    "진주 목걸이",
    [
      [C.white, C.pink],
      [C.pink, C.white],
      [C.sky, C.white],
      [C.lemon, C.coral],
    ],
    (a, b) => ({
      front:
        [
          [126, 240],
          [131, 249],
          [138, 256],
          [162, 256],
          [169, 249],
          [174, 240],
        ]
          .map(([x, y]) => circle(x, y, 4.8, a, shade(a, 0.35), 2))
          .join("") + heart(150, 263, 9, b, shade(b, 0.4), 2.2),
    }),
    { price: 130, box: "110 228 80 50" },
  );

  add(
    "norigae",
    "neck",
    "Hanbok charm",
    "노리개",
    [
      [C.red, C.yellow, C.blue],
      [C.pink, C.white, C.mint],
      [C.purple, C.lilac, C.gold],
    ],
    (a, b, c) => ({
      front:
        stroke("M164 262V280", shade(a, 0.42), 4) +
        flower(164, 284, 11, C.mint, C.gold) +
        [
          [154, a],
          [164, b],
          [174, c],
        ]
          .map(
            ([x, color]) =>
              stroke(`M164 292L${x} 304`, color, 2.8) +
              circle(x, 306, 4, color, shade(color, 0.42), 2) +
              shape(
                `M${x - 3.5} 310H${x + 3.5}L${x + 5} 336H${x - 5}z`,
                color,
                shade(color, 0.42),
                2,
              ),
          )
          .join(""),
    }),
    { price: 170, box: "128 254 72 90" },
  );

  // ----- Shop: things to hold -----

  add(
    "light-stick",
    "hand",
    "Light stick",
    "응원봉",
    [
      [C.pink, C.white],
      [C.lilac, C.white],
      [C.mint, C.white],
      [C.yellow, C.coral],
      [C.sky, C.navy],
    ],
    (a, b) => ({
      held:
        circle(222, 226, 33, tint(a, 0.4)).replace("/>", ' opacity="0.45"/>') +
        stroke("M200 312L212 262", shade(b, 0.42), 17) +
        stroke("M200 312L212 262", b, 12) +
        stroke("M207 262L221 265", shade(a, 0.42), 9) +
        stroke("M207 262L221 265", a, 4.5) +
        circle(221, 230, 25, tint(a, 0.55), shade(a, 0.35)) +
        heart(221, 232, 13, a, shade(a, 0.35), 2.2) +
        stroke("M206 222Q209 214 217 212", C.white, 4.5, 0.95),
    }),
    { price: 150, box: "182 188 80 130" },
  );

  add(
    "balloon",
    "hand",
    "Heart balloon",
    "하트 풍선",
    [[C.red], [C.pink], [C.lilac], [C.sky], [C.yellow]],
    (a) => ({
      behind:
        stroke("M204 292C216 256 236 220 252 150", "#8a7a8c", 2.4) +
        shape("M252 144L245 156H259z", a) +
        heart(252, 108, 38, a, shade(a, 0.4)) +
        stroke("M226 92Q230 80 242 80", tint(a, 0.8), 6, 0.9),
    }),
    { price: 90, box: "188 58 112 240" },
  );

  add(
    "teddy",
    "hand",
    "Teddy bear",
    "곰 인형",
    [
      [C.brown, C.cream, C.red],
      [C.cream, C.white, C.pink],
      [C.pink, C.white, C.sky],
      [C.lilac, C.white, C.yellow],
    ],
    (a, b, c) => ({
      held:
        shape(
          "M192 322Q188 336 200 337Q210 336 208 322zM220 322Q218 336 230 337Q242 334 236 320z",
          a,
        ) +
        oval(214, 306, 20, 22, a, shade(a, 0.42)) +
        oval(214, 310, 12, 13, b) +
        circle(199, 252, 8.5, a, shade(a, 0.42)) +
        circle(229, 252, 8.5, a, shade(a, 0.42)) +
        oval(214, 268, 22, 19, a, shade(a, 0.42)) +
        oval(214, 275, 9.5, 7, b) +
        circle(206, 265, 2.8, C.black) +
        circle(222, 265, 2.8, C.black) +
        oval(214, 272, 3.4, 2.6, C.black) +
        bow(214, 289, 12, c, { tails: false }),
    }),
    { price: 200, box: "180 238 70 106" },
  );

  add(
    "bouquet",
    "hand",
    "Flower bouquet",
    "꽃다발",
    [
      [C.pink, C.yellow, C.white],
      [C.red, C.pink, C.white],
      [C.lilac, C.white, C.lemon],
      [C.yellow, C.coral, C.sky],
    ],
    (a, b, c) => ({
      held:
        [
          [186, 256, 200],
          [232, 252, -20],
          [198, 238, 240],
          [222, 236, -60],
        ]
          .map(([x, y, angle]) => leaf(x, y, 16, angle))
          .join("") +
        shape("M178 262Q208 244 238 262L208 320z", tint(c, 0.4)) +
        flower(191, 252, 14, a) +
        flower(224, 250, 14, a) +
        flower(207, 240, 14, b, C.coral) +
        flower(208, 260, 13, C.white, C.yellow) +
        stroke("M184 272Q208 262 232 272", shade(c, 0.25), 2.2, 0.7) +
        bow(207, 298, 13, b),
    }),
    { price: 160, box: "166 218 84 110" },
  );

  add(
    "fan",
    "hand",
    "Flower fan",
    "부채",
    [
      [C.cream, C.rose, C.red],
      [C.sky, C.white, C.navy],
      [C.pink, C.white, C.purple],
      [C.mint, C.yellow, C.brown],
    ],
    (a, b, c) => ({
      held:
        stroke("M201 316L216 250", shade(c, 0.42), 9.5) +
        stroke("M201 316L216 250", c, 5) +
        circle(223, 236, 33, a, shade(a, 0.42)) +
        stroke(
          "M216 266L230 205M206 262L206 212M228 268L248 218",
          shade(a, 0.2),
          2,
          0.6,
        ) +
        flower(228, 230, 15, b) +
        flower(210, 246, 9, b) +
        leaf(236, 244, 13, 40),
    }),
    { price: 130, box: "182 196 82 128" },
  );

  add(
    "bungeoppang",
    "hand",
    "Fish-shaped bread",
    "붕어빵",
    [
      ["#e0a052", C.white],
      ["#c9803e", C.pink],
      ["#a3673f", C.lemon],
    ],
    (a, b) => ({
      held:
        shape("M210 262L188 244C184 236 192 230 200 236L218 244z", a) +
        shape(
          "M196 258C200 236 228 224 246 240C258 254 252 278 236 286C216 292 194 280 196 258z",
          a,
        ) +
        stroke(
          "M206 256Q212 262 206 270M216 250Q223 258 217 268M227 246Q234 255 228 266",
          shade(a, 0.3),
          2.6,
          0.8,
        ) +
        circle(241, 252, 3.6, shade(a, 0.7)) +
        stroke("M246 264Q242 268 238 266", shade(a, 0.5), 2.6) +
        shape("M186 268L222 296L204 318L180 306z", b) +
        stroke("M192 278L212 300", shade(b, 0.2), 2.2, 0.8),
    }),
    { price: 70, box: "172 222 90 104" },
  );

  // ---------- Using the catalogue ----------

  const get = (id) => ITEMS[id];
  const all = () => Object.values(ITEMS);

  const draw = (id, color = 0) => {
    const item = ITEMS[id];
    return item.draw(...(item.colors[color] || item.colors[0]));
  };

  // One piece on its own, for shelves and gift boxes.
  function icon(id, color = 0) {
    const item = ITEMS[id];
    const { behind = "", front = "", sleeve = "", held = "" } = draw(id, color);
    return `<svg viewBox="${item.box || SLOTS[item.slot].box}" aria-hidden="true">${behind}${front}${sleeve ? both(sleeve) : ""}${held}</svg>`;
  }

  return { SLOTS, get, all, draw, icon };
})();

if (typeof module !== "undefined") module.exports = Clothes;
