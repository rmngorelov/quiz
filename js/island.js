// island.js
// Draws the island: its map, its buildings, and the backdrop behind each
// neighbor. Colours that change at night are set in styles.css.
const Island = (() => {
  const {
    shape,
    flat,
    stroke,
    oval,
    circle,
    group,
    cluster,
    star,
    heart,
    flower,
    shade,
    tint,
    number,
  } = Draw;

  const WIDTH = 1520;
  const HEIGHT = 900;

  const WOOD = "#c99a6b";
  const CREAM = "#fff4dc";
  const STONE = "#c9c6cf";

  // Buildings are drawn around x = 0 with their feet at y = 0.
  const pair = (content) => content + group(content, "scale(-1 1)");
  const at = (x, y, content, scale = 1) =>
    group(
      content,
      `translate(${x} ${y})${scale === 1 ? "" : ` scale(${scale})`}`,
    );

  const box = (x, y, width, height, fill, line) =>
    shape(`M${x} ${y}h${width}v${height}h${-width}z`, fill, line);
  const pane = (x, y, width, height, radius = 3) =>
    `<rect class="window" fill="#cdeefa" stroke="#7a6a86" stroke-width="2.4" x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}"/>`;

  // A smooth line through points, for shores, rivers and paths.
  function spline(points, isClosed = false) {
    const count = points.length;
    const point = (i) =>
      isClosed
        ? points[(i + count) % count]
        : points[Math.max(0, Math.min(count - 1, i))];
    const pieces = Array.from(
      { length: isClosed ? count : count - 1 },
      (_, i) => {
        const [before, from, to, after] = [i - 1, i, i + 1, i + 2].map(point);
        const handle = (base, a, b) =>
          base
            .map((value, axis) => number(value + (b[axis] - a[axis]) / 6))
            .join(" ");
        return `C${handle(from, before, to)} ${handle(to, after, from)} ${to.join(" ")}`;
      },
    );
    return `M${points[0].join(" ")}${pieces.join("")}${isClosed ? "z" : ""}`;
  }

  // ---------- Buildings ----------

  function awning(left, right, y, depth, color, stripes = 8) {
    const step = (right - left) / stripes;
    return Array.from({ length: stripes }, (_, i) => {
      const x = left + step * i;
      return shape(
        `M${number(x)} ${y}h${number(step)}v${depth}q${number(-step / 2)} ${number(step * 0.7)} ${number(-step)} 0z`,
        i % 2 ? "#ffffff" : color,
        shade(color, 0.42),
      );
    }).join("");
  }

  // A tiled roof with the upturned corners of a hanok.
  const tiledRoof = (y, half, height, color) => {
    const eave = half * 1.42;
    const line = shade(color, 0.42);
    const tiles = [-0.72, -0.36, 0, 0.36, 0.72]
      .map((side) =>
        stroke(
          `M${number(half * side)} ${y - height + 4}Q${number(half * side * 1.12)} ${y - height * 0.5} ${number(eave * side * 0.94)} ${y - 4}`,
          line,
          2.4,
          0.55,
        ),
      )
      .join("");
    return (
      shape(
        `M${-half} ${y - height}Q0 ${y - height - 8} ${half} ${y - height}C${number(half * 1.1)} ${number(y - height * 0.55)} ${number(eave * 0.92)} ${number(y - height * 0.3)} ${number(eave)} ${number(y - height * 0.42)}C${number(eave * 0.96)} ${y + 2} ${number(eave * 0.8)} ${y + 2} ${number(eave * 0.62)} ${y}H${number(-eave * 0.62)}C${number(-eave * 0.8)} ${y + 2} ${number(-eave * 0.96)} ${y + 2} ${number(-eave)} ${number(y - height * 0.42)}C${number(-eave * 0.92)} ${number(y - height * 0.3)} ${number(-half * 1.1)} ${number(y - height * 0.55)} ${-half} ${y - height}z`,
        color,
      ) +
      tiles +
      stroke(
        `M${-half - 2} ${y - height}Q0 ${y - height - 9} ${half + 2} ${y - height}`,
        line,
        11,
      ) +
      stroke(
        `M${-half - 2} ${y - height}Q0 ${y - height - 9} ${half + 2} ${y - height}`,
        tint(color, 0.3),
        6,
      )
    );
  };

  const paperDoor = (x, y, width, height) =>
    pane(x, y, width, height, 2) +
    stroke(
      `M${x} ${y}h${width}v${height}h${-width}zM${x + width / 2} ${y}v${height}M${x} ${number(y + height / 3)}h${width}M${x} ${number(y + (height * 2) / 3)}h${width}`,
      "#a8734f",
      2.4,
    );

  const hanok = (width, roof) =>
    box(-width / 2, -46, width, 46, CREAM, shade(CREAM, 0.42)) +
    paperDoor(-15, -36, 30, 36) +
    pair(
      paperDoor(-width / 2 + 9, -36, width / 2 - 34, 20) +
        box(-width / 2 - 2, -48, 7, 48, WOOD),
    ) +
    box(-width / 2 - 8, -3, width + 16, 9, STONE) +
    tiledRoof(-44, width * 0.42, 46, roof);

  const jar = (x, y, size) =>
    group(
      shape("M-9 -20H9C16 -14 14 -2 8 0H-8C-14 -2 -16 -14 -9 -20z", "#9c6247") +
        shape("M-10 -22Q0 -28 10 -22V-19H-10z", "#b97b5c"),
      `translate(${x} ${y}) scale(${size})`,
    );

  const BUILDINGS = {
    dock: () =>
      // the sailboat
      at(
        -104,
        -2,
        stroke("M2 -4V-112", shade(WOOD, 0.42), 8) +
          stroke("M2 -4V-112", WOOD, 4) +
          shape(
            "M7 -104C40 -84 54 -48 50 -14H7z",
            "#ffffff",
            shade("#ffffff", 0.42),
          ) +
          stroke("M12 -34Q32 -30 50 -34M10 -58Q28 -54 44 -58", "#ff9dbb", 7) +
          shape("M-4 -88C-26 -66 -38 -38 -40 -14H-4z", "#ffd866") +
          shape("M2 -112L26 -120L2 -128z", "#ec5a5f") +
          shape(
            "M-62 -8H64C58 18 44 30 22 30H-26C-46 30 -58 16 -62 -8z",
            "#ff8f7d",
          ) +
          stroke("M-58 6Q0 12 60 6", "#ffffff", 6) +
          pair(
            circle(-22, 16, 5, tint("#93d0f7", 0.3), shade("#ff8f7d", 0.42)),
          ),
        1,
      ) +
      // the pier and a little ticket booth
      [-34, 2, 38].map((x) => box(x, -8, 9, 32, shade(WOOD, 0.2))).join("") +
      box(-46, -14, 150, 15, WOOD) +
      stroke(
        "M-22 -14V1M2 -14V1M26 -14V1M50 -14V1M74 -14V1",
        shade(WOOD, 0.35),
        2.2,
        0.7,
      ) +
      box(28, -62, 62, 48, CREAM, shade(CREAM, 0.42)) +
      pane(40, -52, 38, 22) +
      stroke("M36 -30H82", shade(WOOD, 0.2), 6) +
      awning(20, 98, -80, 16, "#5b8fe6", 6) +
      shape("M18 -80Q59 -100 100 -80z", "#5b8fe6") +
      circle(16, -34, 12, "#ffffff", shade("#ec5a5f", 0.42)) +
      stroke(
        "M9 -43A12 12 0 0 1 22 -44M23 -25A12 12 0 0 1 9 -26",
        "#ec5a5f",
        6,
      ) +
      circle(16, -34, 5, tint("#93d0f7", 0.6), shade("#ec5a5f", 0.42), 2),

    village: () =>
      at(-46, -30, hanok(92, "#7f8fae"), 0.86) +
      at(24, 0, hanok(122, "#66759a")) +
      jar(-72, 6, 1) +
      jar(-52, 8, 0.8) +
      jar(-90, 8, 0.7),

    school: () =>
      box(-92, -72, 184, 72, CREAM, shade(CREAM, 0.42)) +
      [-80, -52, 32, 60].map((x) => pane(x, -58, 20, 26)).join("") +
      stroke(
        "M-70 -58v26M-42 -58v26M42 -58v26M70 -58v26M-80 -45h20M-52 -45h20M32 -45h20M60 -45h20",
        "#ffffff",
        2.4,
      ) +
      box(-92, -14, 184, 14, "#ffc3a1") +
      shape("M-104 -70L-84 -104H84L104 -70z", "#ec7a6f") +
      stroke(
        "M-70 -98L-84 -74M-46 -98L-54 -74M46 -98L54 -74M70 -98L84 -74",
        shade("#ec7a6f", 0.3),
        2.4,
        0.6,
      ) +
      box(-28, -104, 56, 104, tint(CREAM, 0.3), shade(CREAM, 0.42)) +
      shape("M-38 -102L0 -138L38 -102z", "#ec7a6f") +
      star(0, -114, 8, "#ffd866") +
      circle(0, -78, 13, "#ffffff", shade(CREAM, 0.5)) +
      stroke("M0 -78V-86M0 -78H6", "#5b4636", 3) +
      shape("M-15 0V-34C-15 -50 15 -50 15 -34V0z", "#8f6fd8") +
      stroke("M0 -44V0", shade("#8f6fd8", 0.4), 2.4) +
      stroke("M118 2V-104", shade(STONE, 0.4), 7) +
      stroke("M118 2V-104", "#ffffff", 3.4) +
      shape(
        "M121 -102C134 -110 142 -94 156 -101V-74C142 -68 134 -83 121 -76z",
        "#93d0f7",
      ) +
      heart(138, -87, 7, "#ffffff"),

    "clock-tower": (now = new Date()) => {
      const turn = (part) => part * Math.PI * 2 - Math.PI / 2;
      const hand = (angle, reach) =>
        `M0 -116L${number(reach * Math.cos(angle))} ${number(-116 + reach * Math.sin(angle))}`;
      const minutes = now.getMinutes() / 60;
      const hours = ((now.getHours() % 12) + minutes) / 12;
      return (
        shape("M-46 0L-38 -152H38L46 0z", "#b9a5ee") +
        stroke(
          "M-40 -30Q0 -24 40 -30M-39 -62Q0 -56 39 -62",
          tint("#b9a5ee", 0.4),
          4,
        ) +
        circle(0, -116, 29, "#ffd866", shade("#ffd866", 0.42)) +
        circle(0, -116, 23, "#ffffff", shade("#ffd866", 0.42)) +
        [0, 0.25, 0.5, 0.75]
          .map((part) =>
            circle(
              number(18 * Math.cos(turn(part))),
              number(-116 + 18 * Math.sin(turn(part))),
              2,
              "#8f6fd8",
            ),
          )
          .join("") +
        stroke(hand(turn(hours), 10), "#453c4e", 4.4) +
        stroke(hand(turn(minutes), 16), "#453c4e", 3) +
        circle(0, -116, 3, "#ec5a5f") +
        shape(
          "M-52 -150L-4 -208Q0 -212 4 -208L52 -150Q0 -138 -52 -150z",
          "#6d5bbd",
        ) +
        stroke(
          "M-24 -154L-4 -196M24 -154L4 -196",
          tint("#6d5bbd", 0.35),
          3,
          0.7,
        ) +
        star(0, -216, 11, "#ffd866", shade("#ffd866", 0.42)) +
        pane(-9, -78, 18, 24, 9) +
        shape("M-14 0V-28C-14 -44 14 -44 14 -28V0z", "#5b4a94") +
        circle(7, -20, 2.4, "#ffd866")
      );
    },

    stage: () =>
      shape("M-96 -14V-84C-96 -140 96 -140 96 -84V-14z", "#6d5bbd") +
      shape("M-82 -14V-82C-82 -124 82 -124 82 -82V-14z", "#4b3f8c") +
      star(-34, -76, 5, "#ffd866") +
      star(30, -88, 4, "#ffffff") +
      pair(
        shape(
          "M-84 -14V-86C-78 -108 -62 -118 -44 -121C-46 -88 -58 -50 -56 -14z",
          "#f0628a",
        ) +
          stroke(
            "M-74 -92Q-74 -50 -74 -16M-60 -108Q-66 -60 -66 -16",
            shade("#f0628a", 0.3),
            2.4,
            0.6,
          ),
      ) +
      [-88, -84, -66, -36, 0, 36, 66, 84, 88]
        .map((x, i) => {
          const y = [-44, -84, -112, -124, -128, -124, -112, -84, -44][i];
          return circle(x, y, 5.5, "#ffe9a3", shade("#ffd866", 0.42), 2);
        })
        .join("") +
      star(0, -140, 18, "#ffd866", shade("#ffd866", 0.42)) +
      stroke("M0 -16V-52", "#d9dcec", 4.4) +
      circle(0, -58, 7, "#453c4e") +
      shape("M-112 -16H112L120 6H-120z", "#8f6fd8") +
      stroke("M-108 -8H108", tint("#8f6fd8", 0.5), 3) +
      pair(
        box(-116, -50, 24, 34, "#453c4e") +
          circle(-104, -40, 4.6, "#8a8198") +
          circle(-104, -27, 7, "#8a8198"),
      ),

    market: () =>
      pair(box(-88, -98, 8, 98, WOOD)) +
      box(-84, -72, 168, 40, "#ffe6c4", shade(WOOD, 0.42)) +
      box(-92, -36, 184, 36, WOOD) +
      stroke(
        "M-92 -18H92M-46 -36V0M0 -36V0M46 -36V0",
        shade(WOOD, 0.35),
        2.4,
        0.7,
      ) +
      cluster(
        [
          [-70, -42, 9],
          [-55, -42, 9],
          [-62, -52, 9],
        ],
        "#ec5a5f",
      ) +
      cluster(
        [
          [-24, -42, 9],
          [-9, -42, 9],
          [-16, -52, 9],
        ],
        "#ffa64d",
      ) +
      cluster(
        [
          [22, -42, 9],
          [37, -42, 9],
          [30, -52, 9],
        ],
        "#8fd16f",
      ) +
      cluster(
        [
          [60, -42, 8],
          [74, -42, 8],
          [67, -51, 8],
        ],
        "#c79bf0",
      ) +
      awning(-102, 102, -112, 24, "#ff8fab", 9) +
      shape("M-106 -112Q0 -134 106 -112z", "#ff8fab") +
      pair(
        stroke("M-96 -86V-74", shade("#ec5a5f", 0.4), 2.6) +
          oval(-96, -62, 10, 13, "#ffb45c", shade("#ec5a5f", 0.4)) +
          stroke("M-103 -70H-89M-103 -54H-89", "#ec5a5f", 3),
      ) +
      shape("M-24 -146H24V-120H-24z", CREAM, shade(WOOD, 0.42)) +
      heart(0, -132, 9, "#ec5a5f", shade("#ec5a5f", 0.4), 2) +
      flat("M-8 -141Q0 -147 8 -141Q0 -137 -8 -141z", "#6fbf73"),

    lighthouse: () =>
      '<path class="beam" opacity="0" d="M-18 -186L-190 -236V-136zM18 -186L190 -236V-136z"/>' +
      cluster(
        [
          [-52, -4, 16],
          [50, -2, 18],
          [-30, 2, 13],
          [30, 4, 13],
        ],
        STONE,
      ) +
      shape("M-28 -154L-42 0H42L28 -154z", "#ffffff", shade("#ffffff", 0.42)) +
      shape("M-31.5 -118L-35 -80H35L31.5 -118z", "#ec5a5f") +
      shape("M-38.5 -42L-42 0H42L38.5 -42z", "#ec5a5f") +
      pane(-8, -108, 16, 20, 8) +
      pane(-8, -70, 16, 20, 8) +
      shape("M-13 0V-24C-13 -38 13 -38 13 -24V0z", "#5b8fe6") +
      box(-40, -162, 80, 10, "#5b8fe6") +
      stroke(
        "M-34 -162V-176M34 -162V-176M-36 -176H36",
        shade("#5b8fe6", 0.3),
        3,
      ) +
      pane(-20, -194, 40, 32, 3) +
      stroke("M-20 -194v32M20 -194v32M0 -194v32", shade("#5b8fe6", 0.3), 3) +
      shape("M-30 -192C-20 -216 20 -216 30 -192z", "#ec5a5f") +
      circle(0, -216, 5, "#ffd866", shade("#ffd866", 0.42)),

    bridge: () =>
      stroke("M-112 -20Q0 -84 112 -20", shade(WOOD, 0.42), 8) +
      stroke("M-112 -20Q0 -84 112 -20", tint(WOOD, 0.1), 4) +
      shape(
        "M-122 14C-70 -44 70 -44 122 14L122 32C76 -14 -76 -14 -122 32z",
        WOOD,
      ) +
      stroke(
        "M-84 -8L-80 8M-50 -20L-47 -4M-17 -27L-16 -10M17 -27L16 -10M50 -20L47 -4M84 -8L80 8",
        shade(WOOD, 0.35),
        2.4,
        0.7,
      ) +
      [-112, -60, 0, 60, 112]
        .map((x) => {
          const y = 14 - 44 * (1 - (x / 122) ** 2);
          return box(x - 5, number(y - 36), 10, 44, tint(WOOD, 0.15));
        })
        .join("") +
      stroke("M-112 -8Q0 -74 112 -8", shade(WOOD, 0.42), 9) +
      stroke("M-112 -8Q0 -74 112 -8", tint(WOOD, 0.25), 5) +
      [-112, -60, 0, 60, 112]
        .map((x) =>
          circle(
            x,
            number(-26 - 44 * (1 - (x / 122) ** 2)),
            6.5,
            "#ff9dbb",
            shade("#ff9dbb", 0.42),
          ),
        )
        .join(""),

    park: () =>
      shape("M44 0C54 -30 54 -52 48 -76H76C70 -52 72 -30 84 0z", "#a8734f") +
      cluster(
        [
          [62, -148, 42],
          [24, -118, 34],
          [100, -118, 34],
          [40, -88, 26],
          [86, -88, 26],
        ],
        "#7fca74",
      ) +
      [
        [44, -134],
        [82, -140],
        [64, -108],
        [28, -106],
        [98, -104],
      ]
        .map(([x, y]) => circle(x, y, 6, "#ff8f5c", shade("#ff8f5c", 0.42), 2))
        .join("") +
      stroke("M10 -112V-34M34 -112V-34", shade(WOOD, 0.3), 3) +
      box(2, -36, 40, 7, WOOD) +
      shape("M-112 4L-82 -28H-2L20 4z", "#ff8f8f") +
      stroke(
        "M-92 -6H8M-102 -17H-2M-86 4L-62 -28M-58 4L-42 -28M-30 4L-22 -28",
        "#ffffff",
        4,
        0.75,
      ) +
      shape("M-112 4L-82 -28H-2L20 4z", "none", shade("#ff8f8f", 0.42)) +
      shape("M-66 -20H-34L-37 -4H-63z", "#b98359") +
      stroke("M-62 -20C-62 -38 -38 -38 -38 -20", shade("#b98359", 0.3), 4) +
      circle(-16, -12, 6, "#ec5a5f", shade("#ec5a5f", 0.42), 2) +
      circle(-6, -8, 6, "#ffd866", shade("#ffd866", 0.42), 2),

    library: () =>
      box(-112, -6, 224, 14, STONE) +
      box(-98, -14, 196, 10, tint(STONE, 0.3)) +
      box(-88, -72, 176, 60, "#ffe9cf", shade(WOOD, 0.42)) +
      paperDoor(-18, -58, 36, 45) +
      pair(
        paperDoor(-70, -56, 38, 26) +
          box(-90, -76, 10, 66, "#d9606a") +
          box(-32, -76, 8, 66, "#d9606a"),
      ) +
      box(-92, -82, 184, 12, "#5fae9f") +
      pair(
        [-80, -56, -32, -8].map((x) => circle(x, -76, 3.4, "#ffd866")).join(""),
      ) +
      tiledRoof(-80, 78, 40, "#4f7f86") +
      box(-52, -146, 104, 28, "#ffe9cf", shade(WOOD, 0.42)) +
      pair(paperDoor(-44, -142, 26, 20) + box(-54, -150, 8, 34, "#d9606a")) +
      tiledRoof(-144, 48, 38, "#4f7f86") +
      box(-17, -124, 34, 22, "#8f6fd8") +
      flat(
        "M-12 -118Q-6 -121 0 -117Q6 -121 12 -118V-107Q6 -110 0 -106Q-6 -110 -12 -107z",
        "#ffffff",
      ) +
      stroke("M0 -117V-106", "#8f6fd8", 2),

    house: () =>
      box(38, -128, 18, 34, "#e08a72") +
      box(-62, -66, 124, 66, CREAM, shade(CREAM, 0.42)) +
      shape(
        "M-82 -60C-70 -112 -30 -124 0 -124S70 -112 82 -60Q0 -44 -82 -60z",
        "#ff9dbb",
      ) +
      stroke(
        "M-58 -70Q-44 -80 -30 -68Q-16 -78 0 -66Q16 -78 30 -68Q44 -80 58 -70M-44 -92Q-30 -100 -16 -90Q0 -100 16 -90Q30 -100 44 -92",
        shade("#ff9dbb", 0.28),
        2.6,
        0.7,
      ) +
      heart(0, -92, 11, "#ffffff", shade("#ff9dbb", 0.42)) +
      shape("M-16 0V-30C-16 -48 16 -48 16 -30V0z", "#93dfc6") +
      circle(9, -20, 2.6, "#ffd866", shade("#ffd866", 0.42), 1.6) +
      pair(
        pane(-52, -44, 24, 22, 11) +
          stroke("M-40 -44v22M-52 -33h24", "#ffffff", 2.4),
      ) +
      pair(
        flower(-50, -4, 8, "#ffd866", "#ff8f5c") +
          flower(-34, -2, 7, "#c8aef5"),
      ) +
      stroke("M92 4V-26", shade(WOOD, 0.3), 7) +
      shape("M78 -26V-40C78 -52 106 -52 106 -40V-26z", "#ec5a5f") +
      stroke("M84 -36H92", "#ffffff", 3),

    shop: () =>
      box(-78, -84, 156, 84, "#a5e3cf") +
      box(-86, -100, 172, 20, tint("#a5e3cf", 0.35), shade("#a5e3cf", 0.42)) +
      pane(-64, -58, 62, 44, 4) +
      stroke("M-64 -58h62v44h-62z", shade("#a5e3cf", 0.5), 3) +
      // a dress in the window
      shape(
        "M-40 -52Q-33 -48 -26 -52L-22 -42L-26 -40L-18 -20Q-33 -14 -48 -20L-40 -40L-44 -42z",
        "#ff8fab",
      ) +
      shape("M14 0V-52H54V0z", "#8f6fd8") +
      pane(20, -46, 28, 20, 3) +
      circle(47, -18, 2.8, "#ffd866") +
      awning(-90, 90, -78, 16, "#ff8fab", 10) +
      shape("M-30 -132H30V-100H-30z", CREAM, shade(WOOD, 0.42)) +
      stroke(
        "M0 -124C4 -128 6 -120 0 -118L-16 -107H16L0 -118",
        "#ec5a5f",
        3.4,
      ) +
      circle(-70, -106, 8, "#ffd866", shade("#ffd866", 0.42)) +
      circle(70, -106, 8, "#ff9dbb", shade("#ff9dbb", 0.42)) +
      pair(circle(-73, -106, 1.4, "#5b4636")),
  };

  // ---------- Plants and shore finds ----------

  const tree = (x, y, size = 1, leaves = "#7fca74", fruit) =>
    at(
      x,
      y,
      oval(0, 0, 26, 7, "#3b2938").replace("/>", ' opacity="0.13"/>') +
        shape("M-7 0C-4 -14 -5 -26 -6 -38H6C5 -26 4 -14 8 0z", "#a8734f") +
        cluster(
          [
            [0, -74, 27],
            [-22, -52, 22],
            [22, -52, 22],
          ],
          leaves,
        ) +
        stroke("M-16 -78Q-10 -90 2 -92", tint(leaves, 0.45), 5, 0.8) +
        (fruit
          ? [
              [-14, -58],
              [10, -72],
              [22, -50],
              [-2, -46],
            ]
              .map(([fx, fy]) =>
                circle(fx, fy, 5, fruit, shade(fruit, 0.42), 1.8),
              )
              .join("")
          : ""),
      size,
    );

  const pine = (x, y, size = 1) =>
    at(
      x,
      y,
      oval(0, 0, 22, 6, "#3b2938").replace("/>", ' opacity="0.13"/>') +
        shape("M-6 0V-20H6V0z", "#a8734f") +
        [
          [-14, 34, 34],
          [-38, 28, 32],
          [-60, 20, 28],
        ]
          .map(([base, half, height]) =>
            shape(
              `M${-half} ${base}Q0 ${base + 10} ${half} ${base}Q${half * 0.4} ${base - height * 0.5} 0 ${base - height}Q${-half * 0.4} ${base - height * 0.5} ${-half} ${base}z`,
              "#57a883",
            ),
          )
          .join(""),
      size,
    );

  const bush = (x, y, color = "#8fd481") =>
    at(
      x,
      y,
      cluster(
        [
          [-13, -9, 12],
          [13, -9, 12],
          [0, -15, 14],
        ],
        color,
      ),
    );

  const rock = (x, y, size = 1) =>
    at(
      x,
      y,
      shape("M-18 0C-22 -14 -8 -22 2 -20C14 -20 22 -8 18 0z", STONE) +
        stroke("M-8 -13Q-2 -17 4 -15", "#ffffff", 3, 0.7),
      size,
    );

  const blooms = (list) =>
    list.map(([x, y, color, size = 9]) => flower(x, y, size, color)).join("");

  const shell = (x, y, color = "#ffc3d0") =>
    at(
      x,
      y,
      shape("M0 6C-12 4 -12 -10 0 -10S12 4 0 6z", color) +
        stroke("M0 4V-7M-3 4L-6 -5M3 4L6 -5", shade(color, 0.3), 1.6, 0.8),
    );

  const bottle = () =>
    `<svg viewBox="-20 -34 40 40" aria-hidden="true">${group(
      shape(
        "M-8 0C-12 -2 -11 -16 -5 -19V-26H5V-19C11 -16 12 -2 8 0z",
        "#c4eef2",
        "#5aa3ad",
      ) +
        shape("M-5 -31H5V-25H-5z", "#c99a6b") +
        shape("M-5 -4V-15H5V-4z", "#fff4dc", "#c9a27a", 1.8) +
        stroke("M-2 -11H2M-2 -8H2", "#c9a27a", 1.6),
      "rotate(24)",
    )}</svg>`;

  // ---------- The map ----------

  // `x` and `y` are the middle of a building's front step, `roof` its height and
  // `reach` its width. The player stops at the `door`; the `neighbor` waits there.
  const SPOTS = {
    dock: {
      x: 188,
      y: 640,
      roof: 122,
      reach: 230,
      door: [262, 662],
      neighbor: [322, 650],
    },
    village: {
      x: 372,
      y: 462,
      roof: 112,
      reach: 210,
      door: [392, 494],
      neighbor: [482, 474],
    },
    school: {
      x: 392,
      y: 262,
      roof: 140,
      reach: 230,
      door: [396, 292],
      neighbor: [272, 276],
    },
    "clock-tower": {
      x: 664,
      y: 292,
      roof: 190,
      reach: 130,
      door: [664, 316],
      neighbor: [740, 300],
    },
    stage: {
      x: 674,
      y: 516,
      roof: 160,
      reach: 240,
      door: [674, 548],
      neighbor: [816, 540],
    },
    market: {
      x: 482,
      y: 706,
      roof: 148,
      reach: 220,
      door: [482, 736],
      neighbor: [616, 722],
    },
    lighthouse: {
      x: 742,
      y: 806,
      roof: 222,
      reach: 130,
      door: [742, 830],
      neighbor: [826, 820],
    },
    bridge: {
      x: 930,
      y: 590,
      roof: 76,
      reach: 250,
      door: [930, 578],
      neighbor: [1052, 612],
    },
    park: {
      x: 1112,
      y: 738,
      roof: 196,
      reach: 240,
      door: [1080, 768],
      neighbor: [1000, 752],
    },
    library: {
      x: 1206,
      y: 290,
      roof: 192,
      reach: 250,
      door: [1206, 322],
      neighbor: [1336, 308],
    },
    shop: {
      x: 1076,
      y: 476,
      roof: 134,
      reach: 190,
      door: [1088, 508],
      neighbor: [1190, 492],
    },
    house: { x: 1338, y: 560, roof: 130, reach: 190, door: [1336, 592] },
  };

  // Paths join doors; some bend around things on the way.
  const PATHS = [
    [
      "dock",
      "village",
      [
        [330, 600],
        [372, 552],
      ],
    ],
    ["dock", "market", [[356, 716]]],
    ["village", "school", [[392, 400]]],
    ["village", "stage", [[520, 572]]],
    ["school", "clock-tower", [[530, 312]]],
    ["clock-tower", "stage", [[668, 420]]],
    ["market", "stage", [[590, 650]]],
    ["market", "lighthouse", [[620, 798]]],
    ["stage", "bridge", [[806, 584]]],
    ["bridge", "shop", [[1036, 540]]],
    [
      "bridge",
      "park",
      [
        [1034, 660],
        [1052, 724],
      ],
    ],
    ["shop", "house", [[1210, 560]]],
    [
      "park",
      "house",
      [
        [1230, 720],
        [1312, 660],
      ],
    ],
    [
      "library",
      "house",
      [
        [1286, 400],
        [1330, 480],
      ],
    ],
  ];

  const pathPoints = ([from, to, bends]) => [
    SPOTS[from].door,
    ...bends,
    SPOTS[to].door,
  ];

  // The points to walk through from one place to another, by the fewest paths.
  function route(from, to) {
    const queue = [[from, [SPOTS[from].door]]];
    const seen = new Set([from]);
    while (queue.length) {
      const [here, points] = queue.shift();
      if (here === to) return points;
      PATHS.forEach((path) => {
        const isForward = path[0] === here;
        if (!isForward && path[1] !== here) return;
        const next = isForward ? path[1] : path[0];
        if (seen.has(next)) return;
        seen.add(next);
        const steps = pathPoints(path);
        if (!isForward) steps.reverse();
        queue.push([next, [...points, ...steps.slice(1)]]);
      });
    }
    return [SPOTS[to].door];
  }

  const SAND = [
    [196, 284],
    [318, 146],
    [530, 96],
    [770, 108],
    [990, 84],
    [1212, 100],
    [1376, 212],
    [1444, 402],
    [1406, 616],
    [1286, 764],
    [1066, 832],
    [850, 856],
    [606, 848],
    [378, 822],
    [200, 722],
    [124, 552],
    [134, 396],
  ];
  const GRASS = [
    [240, 306],
    [346, 192],
    [540, 146],
    [770, 156],
    [990, 132],
    [1196, 148],
    [1330, 242],
    [1386, 406],
    [1350, 594],
    [1240, 704],
    [1050, 782],
    [860, 786],
    [640, 782],
    [420, 758],
    [270, 676],
    [196, 542],
    [196, 410],
  ];
  const HILLS = [
    [
      [262, 318],
      [350, 212],
      [560, 168],
      [780, 178],
      [832, 236],
      [812, 320],
      [690, 348],
      [520, 352],
      [350, 352],
    ],
    [
      [1010, 196],
      [1190, 168],
      [1336, 252],
      [1376, 344],
      [1290, 380],
      [1150, 382],
      [1050, 354],
      [998, 274],
    ],
  ];
  const RIVER = [
    [918, 40],
    [908, 200],
    [926, 380],
    [932, 560],
    [950, 720],
    [968, 900],
  ];

  function map() {
    const shore = spline(SAND, true);
    const field = spline(GRASS, true);
    const river = spline(RIVER);
    const trails = PATHS.map((path) => spline(pathPoints(path))).join("");
    const grassMarks = [
      [300, 400],
      [470, 400],
      [560, 440],
      [800, 430],
      [820, 640],
      [700, 690],
      [560, 620],
      [330, 690],
      [250, 590],
      [440, 620],
      [1010, 420],
      [1180, 640],
      [1290, 640],
      [1240, 470],
      [1020, 680],
      [600, 230],
      [500, 250],
      [780, 240],
      [1080, 240],
      [1300, 300],
      [860, 740],
      [250, 470],
      [1190, 430],
      [780, 560],
    ]
      .map(([x, y]) => `M${x} ${y}l5 -9l5 9M${x + 16} ${y + 7}l4 -7l4 7`)
      .join("");
    const waves = [
      [60, 180],
      [90, 800],
      [250, 60],
      [640, 40],
      [1100, 30],
      [1430, 120],
      [1470, 700],
      [1380, 830],
      [700, 885],
      [1180, 880],
      [40, 420],
      [1490, 330],
      [300, 880],
      [520, 30],
    ]
      .map(([x, y]) => `M${x - 24} ${y}q12 -10 24 0t24 0`)
      .join("");

    const things = [
      ...Object.entries(SPOTS).map(([name, { x, y }]) => [
        y,
        at(x, y, BUILDINGS[name](), name === "clock-tower" ? 0.84 : 1),
      ]),
      ...[
        [246, 392, 0.95],
        [560, 372, 0.8],
        [546, 470, 0.85],
        [1004, 470, 0.85],
        [1190, 690, 0.95],
        [840, 700, 0.95],
        [256, 560, 0.85],
      ].map(([x, y, size]) => [y, tree(x, y, size)]),
      ...[
        [478, 588, 1],
        [780, 640, 0.9],
        [1408, 520, 0.8],
        [320, 366, 0.7],
      ].map(([x, y, size]) => [y, tree(x, y, size, "#ffb3cd")]),
      ...[
        [560, 262, 0.9, "#ff8f5c"],
        [368, 640, 0.9, "#ff8f5c"],
        [1224, 610, 0.8, "#ec5a5f"],
      ].map(([x, y, size, fruit]) => [y, tree(x, y, size, "#8fd481", fruit)]),
      ...[
        [510, 196, 0.85],
        [820, 222, 0.8],
        [1060, 236, 0.9],
        [1096, 206, 0.7],
        [1226, 474, 0.8],
        [212, 500, 0.8],
        [300, 250, 0.8],
        [1330, 666, 0.8],
      ].map(([x, y, size]) => [y, pine(x, y, size)]),
      ...[
        [592, 334],
        [300, 520],
        [700, 600],
        [1010, 336],
        [1130, 566],
        [860, 500],
        [430, 556],
        [960, 758],
        [846, 452],
      ].map(([x, y]) => [y, bush(x, y)]),
    ]
      .sort(([a], [b]) => a - b)
      .map(([, drawing]) => drawing)
      .join("");

    return `<svg class="island" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">
      <clipPath id="on-land"><path d="${shore}"/></clipPath>
      <clipPath id="on-grass"><path d="${field}"/></clipPath>
      <path class="waves" d="${waves}"/>
      <path class="shallows" d="${shore}"/>
      <path class="foam" d="${shore}"/>
      <path class="sand" d="${shore}"/>
      <path class="grass-edge" d="${field}" transform="translate(0 9)"/>
      <path class="grass" d="${field}"/>
      ${HILLS.map((points) => {
        const hill = spline(points, true);
        return `<path class="cliff" d="${hill}" transform="translate(0 30)"/><path class="hill" d="${hill}"/>`;
      }).join("")}
      <path class="tufts" d="${grassMarks}"/>
      <path class="bank" d="${river}" clip-path="url(#on-grass)"/>
      <path class="river" d="${river}" clip-path="url(#on-land)"/>
      <path class="ripples" d="M912 300q8 -7 16 0t16 0M926 450q8 -7 16 0t16 0M930 660q8 -7 16 0t16 0M950 800q8 -7 16 0t16 0"/>
      <path class="trail-edge" d="${trails}"/>
      <path class="trail" d="${trails}"/>
      ${[
        [392, 366],
        [668, 366],
        [1288, 396],
      ]
        .map(([x, y]) =>
          at(
            x,
            y,
            shape("M-24 -20H24L30 22H-30z", WOOD) +
              stroke("M-25 -9H25M-27 2H27M-28 12H28", shade(WOOD, 0.35), 2.6),
          ),
        )
        .join("")}
      ${blooms([
        [452, 512, "#ff9dbb"],
        [470, 520, "#ffffff", 8],
        [300, 480, "#ffd866"],
        [604, 566, "#c8aef5"],
        [622, 574, "#ffffff", 8],
        [760, 536, "#ff9dbb"],
        [540, 670, "#ffd866"],
        [1000, 520, "#c8aef5"],
        [1268, 584, "#ffffff"],
        [1410, 560, "#ffd866", 8],
        [1140, 500, "#ff9dbb", 8],
        [660, 330, "#ffd866", 8],
        [480, 316, "#ff9dbb"],
        [496, 324, "#ffffff", 7],
        [1290, 344, "#ffd866"],
        [1112, 332, "#ff9dbb", 8],
        [860, 612, "#ffffff"],
        [874, 604, "#ffd866", 8],
        [900, 742, "#ff9dbb"],
        [1160, 760, "#c8aef5", 8],
        [716, 420, "#ffffff", 8],
      ])}
      ${shell(320, 796) + shell(1330, 730, "#ffe1a8") + shell(560, 822, "#c8e6f5") + shell(180, 470, "#ffe1a8") + rock(1180, 806, 0.9) + rock(1420, 470, 0.8) + rock(212, 330, 0.8)}
      ${things}
    </svg>`;
  }

  // ---------- Backdrops ----------

  // Where each building sits behind its neighbor, and what the ground is like.
  const SCENES = {
    dock: { ground: "beach", scale: 1.5, x: 590 },
    village: { scale: 1.65, x: 560 },
    school: { scale: 1.45, x: 560 },
    "clock-tower": { sky: "dusk", scale: 1.45, x: 610 },
    stage: { sky: "dusk", scale: 1.6, x: 575 },
    market: { scale: 1.55, x: 575 },
    lighthouse: { ground: "beach", scale: 1.45, x: 610 },
    bridge: { ground: "river", scale: 1.5, x: 560 },
    park: { scale: 1.6, x: 560 },
    library: { scale: 1.4, x: 560 },
    shop: { scale: 1.6, x: 570 },
    house: { scale: 1.6, x: 570 },
  };

  const cloud = (x, y, size) =>
    at(
      x,
      y,
      `<path fill="#ffffff" d="M-52 0a20 20 0 0 1 14 -34a30 30 0 0 1 56 -8a22 22 0 0 1 34 18a14 14 0 0 1 2 24z"/>`,
      size,
    );

  const SKIES = {
    day: { sky: "#c3eaff", hill: "#aee0a6", field: "#a0dc82" },
    dusk: { sky: "#7a70c4", hill: "#6286a8", field: "#7dba93" },
  };

  function backdrop(name) {
    const { ground = "field", sky = "day", scale, x } = SCENES[name];
    const isField = ground === "field";
    const isBeach = ground === "beach";
    const colors = SKIES[sky];
    return `<svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect fill="${colors.sky}" width="800" height="440"/>
      ${
        sky === "dusk"
          ? [
              [90, 60],
              [190, 110],
              [300, 46],
              [420, 90],
              [520, 40],
              [690, 70],
              [748, 130],
              [250, 170],
              [60, 170],
            ]
              .map(([sx, sy], i) => star(sx, sy, i % 3 ? 3 : 5, "#fff0b8"))
              .join("")
          : cloud(150, 96, 1) + cloud(430, 62, 0.75) + cloud(700, 112, 1.1)
      }
      <path fill="${isBeach ? "none" : colors.hill}" d="M0 330C80 250 170 240 250 290C330 220 450 216 540 280C620 230 720 230 800 284V440H0z"/>
      ${isBeach ? '<path fill="#86d8d8" d="M0 296H800V440H0z"/><path fill="none" stroke="#ffffff" stroke-width="6" opacity="0.8" d="M0 344q40 -14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0"/>' : ""}
      <path fill="${isBeach ? "#fbe7b8" : colors.field}" d="M0 ${isField ? 336 : 352}Q200 ${isField ? 308 : 336} 400 ${isField ? 326 : 350}T800 ${isField ? 330 : 346}V440H0z"/>
      ${ground === "river" ? '<path fill="#86d8d8" d="M470 330C500 350 480 390 440 440H680C680 400 640 350 650 330z"/>' : ""}
      ${isField ? tree(40, 352, 1.25) + bush(116, 356) + tree(770, 356, 1.35, "#ffb3cd") : ""}
      ${group(BUILDINGS[name](), `translate(${x} 356) scale(${scale})`)}
      ${
        isField
          ? blooms([
              [250, 402, "#ff9dbb", 11],
              [280, 414, "#ffffff", 9],
              [440, 410, "#ffd866", 11],
              [720, 408, "#c8aef5", 11],
            ])
          : ""
      }
      ${isBeach ? shell(300, 408) + shell(690, 414, "#ffe1a8") + rock(60, 372, 1.3) : ""}
    </svg>`;
  }

  // The player's room, behind the closet and the mirror.
  function room() {
    const papers = Array.from({ length: 11 }, (_, i) =>
      Array.from({ length: 5 }, (_, row) =>
        heart(40 + i * 74 + (row % 2) * 37, 36 + row * 62, 7, "#ffd0dc"),
      ).join(""),
    ).join("");
    return `<svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect fill="#ffe3ea" width="800" height="440"/>
      ${papers}
      <path fill="#e9bd8c" d="M0 330H800V440H0z"/>
      ${stroke("M0 366H800M0 404H800M120 330L96 440M300 330L286 440M500 330L514 440M680 330L704 440", "#d3a06c", 3, 0.6)}
      ${box(-4, 318, 808, 14, "#ffffff", "#e3b9c4")}
      ${at(162, 214, box(-62, -96, 124, 132, "#ffffff", "#c9a27a") + `<path fill="#c3eaff" d="M-52 -86H52V26H-52z"/>` + cloud(8, -30, 0.55) + stroke("M0 -86V26M-52 -30H52", "#ffffff", 7) + shape("M-72 -102H-34C-34 -50 -46 -10 -72 24z", "#ffb3cd") + shape("M72 -102H34C34 -50 46 -10 72 24z", "#ffb3cd") + stroke("M-82 -104H82", "#c99a6b", 8))}
      ${at(640, 330, box(-66, -190, 132, 190, "#ffffff", "#c9a27a") + stroke("M0 -190V0", "#c9a27a", 3) + circle(-10, -92, 4, "#ffd866", "#a8742a", 2) + circle(10, -92, 4, "#ffd866", "#a8742a", 2) + heart(-34, -142, 11, "#ffc3d3") + heart(34, -142, 11, "#ffc3d3"))}
      ${at(
        730,
        336,
        shape("M-18 -34H18L13 0H-13z", "#93d0f7") +
          cluster(
            [
              [0, -62, 18],
              [-17, -48, 14],
              [17, -48, 14],
            ],
            "#7fca74",
          ) +
          flower(-4, -64, 8, "#ffd866") +
          flower(14, -52, 7, "#ffffff"),
      )}
      ${oval(400, 398, 170, 30, "#ffb3cd", "#e487a4")}${oval(400, 398, 134, 21, "#ffe3ea")}
    </svg>`;
  }

  // Behind the counter of the tailor shop.
  function shopInside() {
    const hanging = ["#93dfc6", "#ffd866", "#c8b4f6", "#ff9dbb", "#93d0f7"]
      .map((color, i) =>
        at(
          560 + i * 44,
          122,
          stroke("M0 0V-12L-16 6H16L0 -12", "#8a7260", 3) +
            shape("M-14 6Q0 12 14 6L24 64Q0 74 -24 64z", color),
        ),
      )
      .join("");
    return `<svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect fill="#d3f2e6" width="800" height="440"/>
      ${Array.from({ length: 10 }, (_, i) => `<path fill="#c2ebdc" d="M${i * 84} 0h42v330h-42z"/>`).join("")}
      <path fill="#e9bd8c" d="M0 330H800V440H0z"/>
      ${stroke("M0 366H800M0 404H800M120 330L96 440M300 330L286 440M500 330L514 440M680 330L704 440", "#d3a06c", 3, 0.6)}
      ${box(-4, 318, 808, 14, "#ffffff", "#9fd3c2")}
      ${stroke("M524 104H776", "#c99a6b", 9)}${hanging}
      ${at(
        110,
        200,
        box(-74, -8, 148, 10, WOOD) +
          box(-74, 66, 148, 10, WOOD) +
          [
            ["#ff9dbb", -50],
            ["#93d0f7", -14],
            ["#ffd866", 24],
          ]
            .map(([color, bx]) => box(bx, -36, 30, 28, color))
            .join("") +
          [
            ["#c8b4f6", -44],
            ["#ff9c9c", 4],
          ]
            .map(([color, bx]) =>
              shape(`M${bx} 66V44Q${bx + 18} 30 ${bx + 36} 44V66z`, color),
            )
            .join(""),
      )}
      ${oval(400, 398, 170, 30, "#fff3dc", "#d9b982")}${oval(400, 398, 134, 21, "#ffd9a8")}
    </svg>`;
  }

  return {
    WIDTH,
    HEIGHT,
    SPOTS,
    SCENES,
    map,
    route,
    backdrop,
    room,
    shopInside,
    bottle,
  };
})();

if (typeof module !== "undefined") module.exports = Island;
