// character.js
// Draws the player and the animal neighbors. Everyone shares one body, so any
// clothes from clothes.js fit anyone. In the 300 x 400 drawing the head spans
// y 90 to 225, the shoulders sit at y 238 and the feet stand at y 384.
const Character = (() => {
  const {
    shade,
    tint,
    mix,
    flat,
    stroke,
    shape,
    oval,
    circle,
    group,
    flip,
    both,
    cluster,
    star,
    heart,
    bow,
  } = Draw;

  const HEAD =
    "M75 156C75 112 108 90 150 90S225 112 225 156C229 200 196 225 150 225S71 200 75 156z";
  const BODY =
    "M128 236C117 240 114 252 113 264L109 312Q150 324 191 312L187 264C186 252 183 240 172 236Q150 246 128 236z";
  // Left side only; `both` and `flip` make the right side.
  // Open at the shoulder, so there is no seam where the arm meets the body.
  const ARM =
    "M124 239C110 245 98 266 90 281C82 287 82 301 92 305C102 308 112 301 111 290C116 277 122 266 128 260";
  const LEG = "M119 304H149L147 366Q147 376 134 376T121 366z";
  const FOOT =
    "M114 377C113 366 122 361 134 361S149 367 149 377Q149 384 141 384H122Q114 384 114 377z";
  const NECK = "M138 214H162V236Q150 246 138 236z";
  const UNDERSHIRT =
    "M121 247C127 252 132 264 150 264S173 252 179 247C184 252 186 258 187 264L191 312Q150 324 109 312L113 264C114 258 116 252 121 247z";
  const DARK = "#3b2938";

  // ---------- What the player can choose ----------

  const SKINS = [
    "#ffe8dc",
    "#ffdcc6",
    "#f8cba8",
    "#eab68c",
    "#d49b70",
    "#b67a52",
    "#8f5a3c",
    "#6b402c",
  ];

  const HAIR_COLORS = [
    "#2f2733",
    "#4e342f",
    "#7a4a33",
    "#a9693d",
    "#e0a453",
    "#f4d483",
    "#c4533a",
    "#f48fb1",
    "#b79af0",
    "#7fb6f2",
    "#83d3bd",
    "#eee7ee",
  ];

  const EYE_COLORS = [
    "#5a3a2e",
    "#2f2a3a",
    "#9a6a35",
    "#4f8f5b",
    "#3f78c4",
    "#8a5cc7",
    "#d2557f",
  ];

  // ---------- Hair ----------

  const FULL_BANGS =
    "M70 170C56 112 92 73 150 73S244 112 230 170C226 156 222 146 217 137C205 147 195 149 184 145C174 151 162 152 150 149C138 152 126 151 116 145C105 149 95 147 83 137C78 146 74 156 70 170z";
  const BLUNT_BANGS =
    "M70 170C56 112 92 73 150 73S244 112 230 170C228 160 226 152 223 146Q150 158 77 146C74 152 72 160 70 170z";
  const CENTER_PART =
    "M69 176C54 112 92 73 150 73S246 112 231 176C228 156 208 130 154 100Q150 97 146 100C92 130 72 156 69 176z";
  const SIDE_PART =
    "M69 176C54 112 92 73 150 73S246 112 231 176C228 152 214 128 188 108C168 134 118 150 82 144C76 152 72 162 69 176z";
  const LONG_LOCK =
    "M82 138C66 152 60 188 65 224C68 233 77 232 80 223C86 204 87 178 88 156z";

  const NAPE = "M68 146C56 184 64 214 102 215H198C236 214 244 184 232 146z";

  const strands = (line) =>
    stroke(
      "M116 144Q112 128 117 112M184 144Q188 128 183 112M150 148V122",
      line,
      2,
      0.45,
    );
  const shine = (light) =>
    stroke("M92 116Q104 98 128 90M140 86.5Q146 85.5 152 85.5", light, 6, 0.6);

  // Each style draws up to four parts: `behind` the body, on `top` of the head
  // (hidden by hats), `over` the shoulders, and in `front` of the face.
  const HAIR = {
    long: {
      name: "Long",
      draw: ({ main, line, light, deep }) => ({
        behind: shape(
          "M66 140C52 190 54 262 70 302Q110 322 150 322T230 302C246 262 248 190 234 140z",
          deep,
          line,
        ),
        front:
          both(shape(LONG_LOCK, main, line)) +
          shape(FULL_BANGS, main, line) +
          strands(line) +
          shine(light),
      }),
    },
    hime: {
      name: "Straight cut",
      draw: ({ main, line, light, deep }) => ({
        behind: shape(
          "M66 140C56 190 58 270 62 318H238C242 270 244 190 234 140z",
          deep,
          line,
        ),
        front:
          both(
            shape(
              "M84 134C66 146 62 176 64 210L92 212C90 190 88 172 90 150z",
              main,
              line,
            ),
          ) +
          shape(BLUNT_BANGS, main, line) +
          stroke("M112 151V126M150 153V120M188 151V126", line, 2, 0.45) +
          shine(light),
      }),
    },
    wavy: {
      name: "Wavy",
      draw: ({ main, line, light, deep }) => ({
        behind: shape(
          "M150 90C90 90 56 120 52 156C50 172 54 182 60 190C44 204 44 228 58 242C46 258 52 284 70 292C82 312 112 308 124 316Q150 326 176 316C188 308 218 312 230 292C248 284 254 258 242 242C256 228 256 204 240 190C246 182 250 172 248 156C244 120 210 90 150 90z",
          deep,
          line,
        ),
        front:
          both(
            shape(
              "M82 140C64 150 56 172 66 188C54 200 56 220 68 230C80 232 86 222 82 210C92 200 90 186 84 178C90 168 90 156 88 148z",
              main,
              line,
            ),
          ) +
          shape(SIDE_PART, main, line) +
          stroke(
            "M188 108Q172 112 150 126M188 108Q206 124 214 142",
            line,
            2,
            0.45,
          ) +
          shine(light),
      }),
    },
    bob: {
      name: "Bob",
      draw: ({ main, line, light, deep }) => ({
        behind: shape(
          "M66 140C50 186 52 228 76 242Q112 250 150 250T224 242C248 228 250 186 234 140z",
          deep,
          line,
        ),
        front:
          both(
            shape(
              "M84 136C62 150 54 198 63 230C70 244 90 242 93 230C87 214 84 186 90 156z",
              main,
              line,
            ),
          ) +
          shape(FULL_BANGS, main, line) +
          strands(line) +
          shine(light),
      }),
    },
    short: {
      name: "Short",
      draw: ({ main, line, light, deep }) => ({
        behind: shape(NAPE, deep, line),
        front:
          both(
            shape("M80 140C68 152 66 172 70 188Q80 186 86 158z", main, line),
          ) +
          shape(SIDE_PART, main, line) +
          stroke(
            "M188 108Q172 112 150 126M188 108Q206 124 214 142",
            line,
            2,
            0.45,
          ) +
          shine(light),
      }),
    },
    curly: {
      name: "Curly",
      draw: ({ main, line, light }) => ({
        behind: cluster(
          [
            [62, 196, 27],
            [74, 226, 25],
            [238, 196, 27],
            [226, 226, 25],
            [58, 160, 28],
            [242, 160, 28],
            [70, 124, 31],
            [230, 124, 31],
            [98, 92, 33],
            [202, 92, 33],
            [150, 78, 36],
          ],
          shade(main, 0.07),
          line,
        ),
        front:
          cluster(
            [
              [80, 140, 15],
              [94, 122, 19],
              [116, 110, 20],
              [142, 106, 21],
              [170, 107, 20],
              [194, 114, 19],
              [212, 126, 17],
              [222, 142, 14],
            ],
            main,
            line,
          ) + stroke("M108 106q8-7 16-2M162 100q9-5 16 3", light, 4, 0.6),
      }),
    },
    pony: {
      name: "High ponytail",
      draw: ({ main, line, light, deep, ribbon }) => ({
        top:
          shape(
            "M190 84C222 44 276 66 280 128C282 176 268 216 246 236C248 206 240 172 218 142z",
            deep,
            line,
          ) + stroke("M226 84Q256 104 256 170", line, 2, 0.45),
        behind: shape(NAPE, deep, line),
        front:
          both(
            shape("M80 140C72 154 70 176 74 196Q82 196 86 158z", main, line),
          ) +
          shape(FULL_BANGS, main, line) +
          strands(line) +
          shine(light) +
          bow(212, 92, 17, ribbon, { tails: false, angle: 38 }),
      }),
    },
    twin: {
      name: "Pigtails",
      draw: ({ main, line, light, deep, ribbon }) => ({
        behind:
          both(
            shape(
              "M82 122C46 104 20 142 24 194C27 232 42 256 58 262C58 236 72 212 88 186z",
              deep,
              line,
            ) + stroke("M58 136Q38 160 44 212", line, 2, 0.45),
          ) + shape(NAPE, deep, line),
        front:
          shape(FULL_BANGS, main, line) +
          strands(line) +
          shine(light) +
          both(bow(68, 134, 15, ribbon, { tails: false, angle: -58 })),
      }),
    },
    braids: {
      name: "Two braids",
      draw: ({ main, line, light, deep, ribbon }) => ({
        behind: shape(NAPE, deep, line),
        over: both(
          shape("M74 304Q83 330 92 304z", main, line) +
            [
              [83, 288, 11, 11],
              [82, 270, 13, 12],
              [82, 250, 14.5, 13],
              [83, 229, 15.5, 14],
            ]
              .map(
                ([x, y, rx, ry]) =>
                  oval(x, y, rx, ry, main, line) +
                  stroke(
                    `M${x - rx * 0.6} ${y - 4}Q${x} ${y + 6} ${x + rx * 0.6} ${y - 4}`,
                    line,
                    2,
                    0.5,
                  ),
              )
              .join("") +
            bow(83, 302, 12, ribbon, { tails: false }),
        ),
        front:
          both(
            shape(
              "M84 138C66 152 62 184 68 214Q80 220 86 208C82 190 84 170 90 154z",
              main,
              line,
            ),
          ) +
          shape(CENTER_PART, main, line) +
          stroke("M150 98V76", line, 2, 0.6) +
          shine(light),
      }),
    },
    buns: {
      name: "Space buns",
      draw: ({ main, line, light, deep, ribbon }) => ({
        top: both(
          circle(98, 80, 28, main, line) +
            stroke(
              "M84 86C78 70 96 60 108 68C118 78 106 94 96 88C90 82 96 76 101 78",
              line,
              2,
              0.6,
            ) +
            stroke("M82 72Q88 60 100 58", light, 5, 0.6),
        ),
        behind: shape(NAPE, deep, line),
        front:
          both(
            shape(
              "M80 140C70 156 68 190 74 216C78 220 82 216 82 208C84 190 86 172 88 156z",
              main,
              line,
            ),
          ) +
          shape(FULL_BANGS, main, line) +
          strands(line) +
          shine(light) +
          both(circle(107, 99, 5, ribbon, shade(ribbon, 0.42), 2)),
      }),
    },
    halfbun: {
      name: "Half-up bun",
      draw: ({ main, line, light, deep, ribbon }) => ({
        top:
          circle(150, 62, 30, main, line) +
          stroke(
            "M134 66C130 48 152 40 164 52C172 64 158 78 148 72C142 66 148 60 154 62",
            line,
            2,
            0.6,
          ) +
          stroke("M130 54Q136 42 148 38", light, 5, 0.6),
        behind: shape(
          "M66 140C50 190 50 244 64 276C82 290 104 284 114 292H186C196 284 218 290 236 276C250 244 250 190 234 140z",
          deep,
          line,
        ),
        front:
          both(shape(LONG_LOCK, main, line)) +
          shape(CENTER_PART, main, line) +
          stroke("M150 98V84", line, 2, 0.6) +
          shine(light) +
          bow(150, 86, 15, ribbon, { tails: false }),
      }),
    },
    daenggi: {
      name: "Ribbon braid",
      draw: ({ main, line, light, deep, ribbon }) => ({
        behind: shape(NAPE, deep, line),
        over:
          shape("M205 304L190 350L204 343L212 352L218 306z", ribbon) +
          [
            [210, 290, 12, 11],
            [212, 272, 14, 12],
            [213, 252, 15.5, 13],
            [213, 230, 16.5, 14],
          ]
            .map(
              ([x, y, rx, ry]) =>
                oval(x, y, rx, ry, main, line) +
                stroke(
                  `M${x - rx * 0.6} ${y - 4}Q${x} ${y + 6} ${x + rx * 0.6} ${y - 4}`,
                  line,
                  2,
                  0.5,
                ),
            )
            .join("") +
          shape("M200 298Q210 304 221 298L220 310Q210 315 201 310z", ribbon),
        front:
          both(
            shape(
              "M84 138C68 152 64 182 70 208Q80 212 85 202C82 186 84 170 90 154z",
              main,
              line,
            ),
          ) +
          shape(CENTER_PART, main, line) +
          stroke("M150 98V76", line, 2, 0.6) +
          shine(light),
      }),
    },
  };

  // ---------- Faces ----------

  const highlight = (x, y, r) => circle(x, y, r, "#ffffff");

  const bigEye = (x, color) =>
    oval(x, 170, 11.5, 15, shade(color, 0.55)) +
    oval(x, 175, 8.8, 9, tint(color, 0.14)) +
    oval(x, 169, 5.6, 8, DARK) +
    highlight(x - 4, 163.5, 4.4) +
    highlight(x + 4.5, 177, 2.2);

  const EYES = {
    sparkle: {
      name: "Sparkle",
      draw: (color) =>
        [122, 178].map((x) => bigEye(x, color)).join("") +
        both(stroke("M108 164Q113 152 127 153", DARK, 3.4)),
    },
    round: {
      name: "Round",
      draw: (color) =>
        [122, 178]
          .map(
            (x) =>
              oval(x, 170, 8.5, 12, shade(color, 0.45)) +
              highlight(x - 2.8, 164.5, 3.5),
          )
          .join(""),
    },
    lashes: {
      name: "Lashes",
      draw: (color) =>
        [122, 178].map((x) => bigEye(x, color)).join("") +
        both(
          stroke("M108 164Q113 152 128 153", DARK, 3.6) +
            stroke("M108 163L101 160M111 157L105 152", DARK, 2.8),
        ),
    },
    cat: {
      name: "Cat eyes",
      draw: (color) =>
        [122, 178].map((x) => bigEye(x, color)).join("") +
        both(
          stroke("M109 163Q115 153 129 155", DARK, 3.2) +
            flat(
              "M111 162C106 160 101 156 98 150C104 154 110 155 116 154z",
              DARK,
            ),
        ),
    },
    starry: {
      name: "Starry",
      draw: (color) =>
        [122, 178]
          .map(
            (x) =>
              oval(x, 170, 11.5, 15, shade(color, 0.45)) +
              oval(x, 176, 8.8, 8, tint(color, 0.15)) +
              star(x - 1, 167, 5.6, "#ffffff") +
              highlight(x + 5, 179, 2),
          )
          .join("") + both(stroke("M108 164Q113 152 127 153", DARK, 3.4)),
    },
    sleepy: {
      name: "Cool",
      draw: (color) =>
        [122, 178]
          .map(
            (x) =>
              flat(
                `M${x - 10} 167H${x + 10}Q${x + 10} 181 ${x} 181T${x - 10} 167z`,
                shade(color, 0.5),
              ) + highlight(x - 3.5, 171, 2.6),
          )
          .join("") +
        both(stroke("M108 168Q112 164 133 166M108 168L103 171", DARK, 3.4)),
    },
    happy: {
      name: "Smiley",
      draw: () => both(stroke("M111 172Q122 157 133 172", DARK, 4)),
    },
  };

  const MOUTHS = {
    smile: {
      name: "Smile",
      draw: () => stroke("M141 194Q150 202 159 194", DARK, 3),
    },
    open: {
      name: "Laugh",
      draw: () =>
        shape(
          "M139 192Q150 197 161 192Q159 209 150 209T139 192z",
          "#b8425a",
          DARK,
          2.6,
        ) +
        flat("M144 204Q150 199 156 204Q153 208 150 208T144 204z", "#ff9fae"),
    },
    cat: {
      name: "Cat smile",
      draw: () => stroke("M138 194Q144 202 150 194Q156 202 162 194", DARK, 3),
    },
    small: {
      name: "Little o",
      draw: () => oval(150, 197, 4, 4.8, "#b8425a", DARK, 2.4),
    },
    tongue: {
      name: "Silly",
      draw: () =>
        shape("M148 197Q149 208 154.5 208T160 196z", "#ff8fa3", DARK, 2.4) +
        stroke("M140 194Q150 202 162 194", DARK, 3),
    },
    grin: {
      name: "Grin",
      draw: () =>
        shape(
          "M138 192Q150 197 162 192Q160 205 150 205T138 192z",
          "#ffffff",
          DARK,
          2.6,
        ),
    },
  };

  const CHEEKS = {
    blush: {
      name: "Rosy",
      draw: (skin) => both(oval(101, 189, 12, 7, mix(skin, "#ff5f7e", 0.42))),
    },
    freckles: {
      name: "Freckles",
      draw: (skin) =>
        both(
          [
            [96, 186],
            [104, 190],
            [111, 185],
            [103, 182],
          ]
            .map(([x, y]) => circle(x, y, 1.9, shade(skin, 0.42)))
            .join(""),
        ),
    },
    hearts: {
      name: "Hearts",
      draw: () => both(heart(100, 189, 7, "#ff7d9c")),
    },
    stars: {
      name: "Stars",
      draw: () => both(star(100, 188, 5.5, "#ffc845")),
    },
    plain: { name: "None", draw: () => "" },
  };

  const MOODS = {
    joy: { eyes: "happy", mouth: "open" },
    oops: { mouth: "small" },
  };

  function face(look, mood) {
    const { eyes, mouth } = { ...look, ...MOODS[mood] };
    return (
      CHEEKS[look.cheeks].draw(look.skin) +
      group(EYES[eyes].draw(look.eyeColor), "", "eyes") +
      stroke("M148 186Q150 188 152 186", shade(look.skin, 0.4), 2.6) +
      group(MOUTHS[mouth].draw(), "translate(0 3)")
    );
  }

  // ---------- Animal neighbors ----------

  const animalEyes = (mood, extra = "") =>
    group(
      mood === "joy"
        ? EYES.happy.draw()
        : [122, 178]
            .map(
              (x) =>
                oval(x, 166, 8.5, 11.5, DARK) +
                highlight(x - 2.8, 161, 3.4) +
                highlight(x + 3, 171, 1.6),
            )
            .join("") + extra,
      "",
      "eyes",
    );
  const animalMouth = (mood, y = 193) =>
    mood === "joy"
      ? shape(
          `M139 ${y}Q150 ${y + 4} 161 ${y}Q159 ${y + 15} 150 ${y + 15}T139 ${y}z`,
          "#b8425a",
          DARK,
          2.6,
        )
      : stroke(
          `M139 ${y}Q144.5 ${y + 7} 150 ${y}Q155.5 ${y + 7} 161 ${y}`,
          DARK,
          2.8,
        );
  const rosy = (fur) => both(oval(98, 190, 11, 6.5, mix(fur, "#ff6f8a", 0.45)));
  const whiskers = both(stroke("M92 184L70 180M92 191L69 192", DARK, 2, 0.6));

  const ANIMALS = {
    otter: {
      fur: "#a97c5f",
      behind: (fur) =>
        shape(
          "M188 296C226 300 252 330 246 362C236 374 214 362 200 340z",
          shade(fur, 0.12),
        ) +
        both(
          circle(84, 114, 17, fur, shade(fur, 0.42)) +
            circle(84, 114, 8, shade(fur, 0.25)),
        ),
      face: (fur, mood) =>
        flat(
          "M150 172C178 172 200 184 196 202C186 220 168 224 150 224S114 220 104 202C100 184 122 172 150 172z",
          "#f6e2ca",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        whiskers +
        oval(150, 181, 11, 8, DARK) +
        highlight(146, 178, 2.4) +
        animalMouth(mood, 195),
    },
    rabbit: {
      fur: "#fff5ee",
      behind: (fur) =>
        both(
          shape(
            "M104 116C86 72 88 20 112 12C138 12 144 70 138 108z",
            fur,
            shade(fur, 0.32),
          ) +
            flat(
              "M110 98C100 68 100 36 112 30C126 32 128 68 126 94z",
              "#ffc2cf",
            ),
        ),
      line: 0.32,
      face: (fur, mood) =>
        rosy(fur) +
        animalEyes(mood) +
        shape("M144 180H156Q155 187 150 187T144 180z", "#ff93a8", DARK, 2.2) +
        animalMouth(mood, 193),
    },
    puppy: {
      fur: "#f6d19c",
      behind: () => "",
      over: () =>
        both(
          shape(
            "M98 104C68 98 48 128 50 176C52 204 74 208 82 188C88 160 94 132 108 112z",
            "#b67b4e",
          ),
        ),
      face: (fur, mood) =>
        flat(
          "M152 104C190 98 214 126 212 164C208 188 176 190 164 172C156 150 148 128 152 104z",
          "#dba066",
        ) +
        flat(
          "M150 172C174 172 188 184 186 200C180 218 166 223 150 223S120 218 114 200C112 184 126 172 150 172z",
          "#fff4e2",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        oval(150, 181, 11, 8, DARK) +
        highlight(146, 178, 2.4) +
        (mood === "joy"
          ? ""
          : flat("M151 199Q152 212 157 210T160 197z", "#ff8fa3")) +
        animalMouth(mood, 195),
    },
    cat: {
      fur: "#a9a6c8",
      behind: (fur) =>
        stroke("M190 322C244 330 262 292 244 262", shade(fur, 0.42), 21) +
        stroke("M190 322C244 330 262 292 244 262", fur, 16) +
        both(
          shape("M74 152L60 88Q62 74 76 78L130 104z", fur) +
            flat("M80 128L71 94L104 106z", "#ffb9c8"),
        ),
      face: (fur, mood) =>
        stroke(
          "M150 94V116M134 97L138 114M166 97L162 114",
          shade(fur, 0.35),
          6,
        ) +
        flat(
          "M150 176C172 176 184 186 182 200C176 216 164 223 150 223S124 216 118 200C116 186 128 176 150 176z",
          "#f5f1fb",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        whiskers +
        shape("M144 181H156Q155 188 150 188T144 181z", "#ff93a8", DARK, 2.2) +
        animalMouth(mood, 194),
    },
    tiger: {
      fur: "#fbb35c",
      behind: (fur) =>
        stroke("M190 322C246 332 266 292 246 258", shade(fur, 0.42), 23) +
        stroke("M190 322C246 332 266 292 246 258", fur, 18) +
        stroke(
          "M222 316L228 332M244 292L258 300M244 266L260 262",
          "#5b3a3c",
          6,
        ) +
        both(
          circle(88, 110, 22, fur, shade(fur, 0.42)) +
            circle(88, 110, 11, "#fff1dc"),
        ),
      face: (fur, mood) =>
        stroke(
          "M132 104Q150 111 168 104M136 118Q150 124 164 118M150 98V130",
          "#5b3a3c",
          6,
        ) +
        both(
          stroke("M77 164Q88 164 95 170M75 180Q86 178 92 182", "#5b3a3c", 5.5),
        ) +
        cluster(
          [
            [136, 193, 17],
            [164, 193, 17],
            [150, 200, 16],
          ],
          "#fff7ea",
          "#fff7ea",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        shape("M141 179H159Q157 190 150 190T141 179z", "#e8697f", DARK, 2.4) +
        animalMouth(mood, 196),
    },
    bear: {
      fur: "#fff3df",
      behind: (fur) =>
        both(
          circle(88, 108, 22, fur, shade(fur, 0.36)) +
            circle(88, 108, 11, "#f5cfae"),
        ),
      line: 0.36,
      face: (fur, mood) =>
        oval(150, 192, 27, 20, "#f7dcbb") +
        rosy(fur) +
        animalEyes(mood) +
        oval(150, 182, 10, 7.5, DARK) +
        highlight(146.5, 179.5, 2.2) +
        animalMouth(mood, 195),
    },
    duck: {
      fur: "#ffdc6b",
      behind: (fur) =>
        shape(
          "M144 96C130 78 140 62 156 62C150 70 154 76 166 74C164 84 162 90 160 96z",
          fur,
        ),
      face: (fur, mood) =>
        rosy(fur) +
        animalEyes(mood) +
        (mood === "joy"
          ? shape(
              "M126 192Q150 200 174 192Q170 212 150 212T126 192z",
              "#d9603b",
            )
          : "") +
        shape(
          "M116 188C124 176 138 180 150 176C162 180 176 176 184 188C184 200 166 200 150 200S116 200 116 188z",
          "#ff9d4d",
        ) +
        stroke("M143 184l1 2M157 184l-1 2", DARK, 2.6),
    },
    deer: {
      fur: "#dda873",
      behind: (fur) =>
        both(
          stroke(
            "M122 98C116 78 104 72 100 54M114 78C120 72 122 66 122 58",
            "#7a4d3a",
            11.5,
          ) +
            stroke(
              "M122 98C116 78 104 72 100 54M114 78C120 72 122 66 122 58",
              "#b98359",
              7,
            ) +
            shape("M86 132C62 108 36 108 28 120C34 146 62 158 86 154z", fur) +
            flat(
              "M80 138C62 122 46 120 40 124C46 140 62 148 80 148z",
              "#ffd5c2",
            ),
        ),
      face: (fur, mood) =>
        [
          [134, 108, 5.5],
          [152, 102, 5.5],
          [168, 110, 5.5],
          [143, 122, 4],
          [160, 124, 4],
        ]
          .map(([x, y, r]) => circle(x, y, r, "#fff1dc"))
          .join("") +
        flat(
          "M150 174C172 174 184 186 182 200C176 217 164 224 150 224S124 217 118 200C116 186 128 174 150 174z",
          "#fff1dc",
        ) +
        rosy(fur) +
        animalEyes(
          mood,
          both(stroke("M112 158L106 153M110 163L103 161", DARK, 2.6)),
        ) +
        oval(150, 182, 10, 7.5, DARK) +
        highlight(146.5, 179.5, 2.2) +
        animalMouth(mood, 195),
    },
    squirrel: {
      fur: "#d48b58",
      behind: (fur) =>
        shape(
          "M186 338C262 350 306 270 282 206C264 162 210 168 214 208C218 238 236 262 196 292z",
          fur,
        ) +
        stroke("M214 322C258 312 280 254 264 214", tint(fur, 0.35), 13, 0.8) +
        both(
          shape("M84 126C72 92 78 66 88 58C106 66 122 86 128 104z", fur) +
            flat("M94 110C86 90 88 78 92 72C104 80 112 92 116 102z", "#ffd5c2"),
        ),
      face: (fur, mood) =>
        stroke("M150 94V128", shade(fur, 0.4), 8) +
        both(stroke("M136 97Q138 112 137 124", "#fff1dc", 6)) +
        both(
          flat(
            "M80 184C82 172 102 172 112 184C120 200 118 216 112 217C92 212 80 200 80 184z",
            "#fff1dc",
          ),
        ) +
        flat(
          "M150 176C168 176 178 188 176 202C172 217 162 224 150 224S128 217 124 202C122 188 132 176 150 176z",
          "#fff1dc",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        oval(150, 182, 9, 6.5, DARK) +
        highlight(147, 180, 2) +
        (mood === "joy" ? "" : flat("M145 197h10v8q-5 3-10 0z", "#ffffff")) +
        animalMouth(mood, 194),
    },
    haechi: {
      fur: "#8bd5c5",
      behind: (fur) =>
        stroke(
          "M192 322C240 336 268 306 250 278C238 264 222 276 230 288",
          shade(fur, 0.42),
          20,
        ) +
        stroke(
          "M192 322C240 336 268 306 250 278C238 264 222 276 230 288",
          "#ffe7a6",
          15,
        ) +
        cluster(
          [
            [62, 184, 21],
            [72, 214, 20],
            [60, 150, 22],
            [72, 118, 23],
            [96, 94, 23],
            [124, 80, 22],
            [238, 184, 21],
            [228, 214, 20],
            [240, 150, 22],
            [228, 118, 23],
            [204, 94, 23],
            [176, 80, 22],
            [98, 232, 16],
            [202, 232, 16],
          ],
          "#ffe7a6",
          shade("#ffe7a6", 0.38),
        ),
      face: (fur, mood) =>
        shape(
          "M140 98C140 78 146 62 154 52C162 66 164 82 162 98Q150 104 140 98z",
          "#ffc64d",
        ) +
        stroke(
          "M143 86Q152 90 162 86M146 74Q153 77 160 74",
          shade("#ffc64d", 0.4),
          2.4,
        ) +
        both(
          stroke(
            "M104 146C102 134 116 130 122 138C126 146 116 150 113 144",
            shade(fur, 0.42),
            4,
          ),
        ) +
        flat(
          "M150 180C176 180 190 190 188 204C182 219 166 224 150 224S118 219 112 204C110 190 124 180 150 180z",
          "#eafaf4",
        ) +
        rosy(fur) +
        animalEyes(mood) +
        shape(
          "M134 184C134 174 142 172 150 172S166 174 166 184Q166 191 150 191T134 184z",
          shade(fur, 0.22),
        ) +
        (mood === "joy"
          ? ""
          : both(flat("M134 199L138 208L142 200z", "#ffffff"))) +
        animalMouth(mood, 197),
    },
    magpie: {
      fur: "#4a5578",
      behind: (fur) =>
        shape("M178 318L250 352L244 362L252 372L170 344z", shade(fur, 0.2)) +
        shape("M146 94C140 74 150 62 164 60C160 72 164 82 160 94z", fur),
      face: (fur, mood) =>
        both(oval(122, 168, 19, 22, "#ffffff")) +
        rosy(fur) +
        animalEyes(mood) +
        (mood === "joy" ? shape("M136 194L164 194L150 210z", "#d9603b") : "") +
        shape(
          "M132 187Q150 170 168 187Q152 194 150 206Q148 194 132 187z",
          "#ffc04d",
        ),
    },
  };

  // ---------- Putting it together ----------

  const ARM_TURNS = { stand: 0, cheer: 82, shy: -14 };

  // `outfit` maps a slot to { id, color }. `animal` replaces the player's look.
  function draw({
    look = DEFAULT_LOOK,
    animal,
    outfit = {},
    pose = "stand",
    mood = "calm",
    className = "",
    box = "0 0 300 400",
    label,
  }) {
    const worn = Object.fromEntries(
      Object.entries(outfit)
        .filter(([, piece]) => piece)
        .map(([slot, piece]) => [slot, Clothes.draw(piece.id, piece.color)]),
    );
    const layer = (name, ...slots) =>
      slots.map((slot) => worn[slot]?.[name] || "").join("");

    const creature = ANIMALS[animal];
    const skin = creature ? creature.fur : look.skin;
    const skinLine = shade(skin, creature?.line || 0.4);
    const hair = creature
      ? {}
      : HAIR[look.hair].draw({
          main: look.hairColor,
          deep: shade(look.hairColor, 0.14),
          line: shade(look.hairColor, 0.48),
          light: tint(look.hairColor, 0.45),
          ribbon: look.ribbon || "#ff8fab",
        });

    const sleeves = layer("sleeve", "top", "dress");
    const arm = shape(ARM, skin, skinLine) + sleeves;
    const fist = circle(98, 293, 10.5, skin, skinLine);
    const holding = layer("held", "hand");
    const turn = ARM_TURNS[pose];
    // A full hand stays low so nothing swings into the face.
    const rightTurn = holding ? Math.min(turn, 12) : turn;

    const arms =
      group(arm, `rotate(${turn} 127 246)`, "arm arm-left") +
      group(flip(arm), `rotate(${-rightTurn} 173 246)`, "arm arm-right");
    const hasTail = Boolean(worn.dress?.hidesLegs);
    const headPart = (content) => group(content, "translate(0 6)");

    const layers = [
      oval(150, 383, 62, 9, "#3b2938").replace("/>", ' opacity="0.14"/>'),
      layer("behind", "back", "hand"),
      headPart(
        layer("behind", "head") +
          (creature ? creature.behind(skin) : "") +
          (worn.head?.covers ? "" : hair.top || "") +
          (hair.behind || ""),
      ),
      hasTail
        ? ""
        : both(shape(LEG, skin, skinLine) + shape(FOOT, skin, skinLine)) +
          layer("front", "socks", "shoes") +
          flat("M113 296H187L188 326H112z", "#fffaf2"),
      shape(NECK, skin, skinLine),
      hasTail
        ? ""
        : shape(BODY, skin, skinLine) +
          shape(UNDERSHIRT, "#fffaf2", shade("#fffaf2", 0.25)),
      layer("front", "bottom", "top", "dress", "back", "neck"),
      pose === "cheer" ? "" : arms,
      headPart(
        (hair.over || "") +
          (creature
            ? ""
            : both(
                oval(74, 170, 9, 12, skin, skinLine) +
                  oval(74, 171, 4, 6, shade(skin, 0.18)),
              )) +
          shape(HEAD, skin, skinLine) +
          (creature ? creature.face(skin, mood) : face(look, mood)) +
          (creature?.over?.(skin) || "") +
          (hair.front || "") +
          layer("front", "face", "head"),
      ),
      // Raised arms go in front, or the big head would hide them.
      pose === "cheer" ? arms : "",
      // Held things go last, so long hair never hides them.
      holding
        ? group(
            holding + flip(fist),
            `rotate(${-rightTurn} 173 246)`,
            "arm arm-right",
          )
        : "",
    ];

    return `<svg class="character ${className}" viewBox="${box}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g class="figure">${layers.join("")}</g></svg>`;
  }

  const DEFAULT_LOOK = {
    skin: SKINS[1],
    hair: "long",
    hairColor: HAIR_COLORS[1],
    eyes: "sparkle",
    eyeColor: EYE_COLORS[0],
    mouth: "smile",
    cheeks: "blush",
  };

  // Swaps anything this version doesn't know for the default.
  function fixLook(look) {
    const choices = {
      skin: SKINS,
      hair: Object.keys(HAIR),
      hairColor: HAIR_COLORS,
      eyes: Object.keys(EYES),
      eyeColor: EYE_COLORS,
      mouth: Object.keys(MOUTHS),
      cheeks: Object.keys(CHEEKS),
    };
    return Object.fromEntries(
      Object.entries(choices).map(([part, known]) => [
        part,
        known.includes(look[part]) ? look[part] : DEFAULT_LOOK[part],
      ]),
    );
  }

  const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

  const randomLook = () => ({
    skin: pickFrom(SKINS),
    hair: pickFrom(Object.keys(HAIR)),
    hairColor: pickFrom(HAIR_COLORS),
    eyes: pickFrom(Object.keys(EYES)),
    eyeColor: pickFrom(EYE_COLORS),
    mouth: pickFrom(Object.keys(MOUTHS)),
    cheeks: pickFrom(Object.keys(CHEEKS)),
  });

  return {
    draw,
    randomLook,
    fixLook,
    DEFAULT_LOOK,
    SKINS,
    HAIR_COLORS,
    EYE_COLORS,
    HAIR,
    EYES,
    MOUTHS,
    CHEEKS,
    HEAD_BOX: "46 44 208 190",
  };
})();

if (typeof module !== "undefined") module.exports = Character;
