// art.js
// Small drawings used around the screens: icons, coins, hearts and gifts.
const Art = (() => {
  const {
    shape,
    stroke,
    circle,
    group,
    heart,
    star,
    flower,
    bow,
    sparkle,
    shade,
    tint,
  } = Draw;

  const icon = (paths) =>
    `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const picture = (box, content, className) =>
    `<svg class="${className}" viewBox="${box}" aria-hidden="true">${content}</svg>`;

  const BELL = "M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z";

  const ICONS = {
    listen: icon(
      `<path class="solid" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>`,
    ),
    soundOn: icon(
      `<path class="solid" d="${BELL}"/><path d="M12 5.5V4M10.5 21h3"/>`,
    ),
    soundOff: icon(`<path d="${BELL}M12 5.5V4M10.5 21h3M4 4l16 16"/>`),
    back: icon(`<path d="M14.5 5.5L8 12l6.5 6.5"/>`),
    erase: icon(`<path d="M9 5.5h11.5v13H9L3 12zM12 9.5l5 5M17 9.5l-5 5"/>`),
    shift: icon(`<path d="M12 4.5l7.5 8H15.5v6h-7v-6H4.5z"/>`),
    right: icon(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
    wrong: icon(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`),
    island: icon(
      `<path class="solid" d="M3 17.5C5 13 9 12 12 12s7 1 9 5.5c-3 2.5-15 2.5-18 0z"/><path d="M12 12c0-3 .5-5 1.5-7M13.5 5C11 3 8.5 3.5 7 5.5M13.5 5c2.5-1.5 5-.5 6 1.5M13.5 5c.5 2-.5 4-2 5"/>`,
    ),
    closet: icon(
      `<path d="M12 9V7.8c2-.4 2-3.3 0-3.3-1.2 0-1.9.8-1.9 1.8M12 9l8.5 6.2c1 .8.5 2.3-.8 2.3H4.3c-1.3 0-1.8-1.5-.8-2.3z"/>`,
    ),
    shop: icon(
      `<path class="solid" d="M5 9h14l1 11H4z"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"/>`,
    ),
    test: icon(
      `<path class="solid" d="M4 20l1.2-4.8L16 4.5l3.5 3.5L8.8 18.8z"/><path d="M13.5 7l3.5 3.5M13 20h7"/>`,
    ),
    lock: icon(
      `<path class="solid" d="M6 11h12v9H6z"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,
    ),
    camera: icon(
      `<path d="M4 8h4l1.5-2.5h5L16 8h4v11H4z"/><circle cx="12" cy="13.2" r="3.3"/>`,
    ),
    face: icon(
      `<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1.9 2.3 5.1 2.3 7 0M9 9.7v.6M15 9.7v.6"/>`,
    ),
    mix: icon(
      `<path d="M4 7h3.5c5 0 5 10 10 10H20M4 17h3.5c1.5 0 2.6-1 3.4-2.2M13.5 9.2C14.4 8 15.6 7 17.5 7H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>`,
    ),
    more: icon(
      `<circle class="solid" cx="6" cy="12" r="1"/><circle class="solid" cx="12" cy="12" r="1"/><circle class="solid" cx="18" cy="12" r="1"/>`,
    ),
  };

  // An old Korean brass coin with a square hole.
  const coin = picture(
    "0 0 40 40",
    circle(20, 20, 17, "#f7c548", "#a8742a", 2.6) +
      circle(20, 20, 12.5, "none", "#d99f36", 2) +
      shape("M14.5 14.5h11v11h-11z", "#fff6da", "#a8742a", 2.4) +
      stroke("M8.5 16Q10 10.5 15 8.5", "#fff3c4", 2.6),
    "coin",
  );

  const heartMark = (isFull) =>
    picture(
      "0 0 32 30",
      heart(
        16,
        15,
        12,
        isFull ? "#ff7d9c" : "#ffffff",
        isFull ? "#b8425a" : "#c9b6b0",
        2.6,
      ),
      "heart-mark",
    );

  // One flower for each word of a lesson: a bud until the word is done.
  const bloom = (isOpen, color = "#ff9dbb") =>
    picture(
      "0 -3 40 55",
      stroke("M20 50V26", "#6fae62", 4) +
        shape(
          "M20 44C10 44 7 36 8 32C16 32 20 38 20 44zM20 40C30 40 33 32 32 28C24 28 20 34 20 40z",
          "#8fd481",
        ) +
        (isOpen
          ? flower(20, 16, 15, color)
          : shape(
              "M20 30C10 26 12 14 20 10C28 14 30 26 20 30z",
              "#cfe9b9",
              "#7fae6a",
            )),
      `bloom${isOpen ? " open" : ""}`,
    );

  // The lid and the box are separate groups, so the lid can fly off.
  const gift = (color = "#ff9dbb", ribbon = "#ffd866") =>
    picture(
      "0 0 200 200",
      group(
        shape("M34 86H166V176Q166 184 158 184H42Q34 184 34 176z", color) +
          shape("M88 86H112V184H88z", ribbon) +
          [
            [58, 112],
            [142, 112],
            [62, 156],
            [138, 156],
            [52, 134],
            [150, 136],
          ]
            .map(([x, y]) => heart(x, y, 6, tint(color, 0.55)))
            .join(""),
        "",
        "gift-box",
      ) +
        group(
          shape(
            "M24 62H176Q180 62 180 66V88Q180 92 176 92H24Q20 92 20 88V66Q20 62 24 62z",
            shade(color, 0.08),
          ) +
            shape("M86 62H114V92H86z", ribbon) +
            bow(100, 54, 42, ribbon, { tails: false }),
          "",
          "gift-lid",
        ),
      "gift",
    );

  // Light rays and stars behind a new piece of clothing.
  const burst = picture(
    "-100 -100 200 200",
    Array.from({ length: 12 }, (_, i) => {
      const [from, to] = [i * 30 - 7, i * 30 + 7].map(
        (degrees) => (degrees * Math.PI) / 180,
      );
      return `<path class="ray" d="M0 0L${(100 * Math.cos(from)).toFixed(1)} ${(100 * Math.sin(from)).toFixed(1)}L${(100 * Math.cos(to)).toFixed(1)} ${(100 * Math.sin(to)).toFixed(1)}z"/>`;
    }).join("") +
      [
        [-72, -52, 7, "#ff9dbb"],
        [70, -58, 9, "#ffd866"],
        [78, 42, 6, "#93dfc6"],
        [-76, 40, 9, "#93d0f7"],
      ]
        .map(([x, y, r, color]) => star(x, y, r, color))
        .join("") +
      sparkle(-40, -80, 9) +
      sparkle(46, 78, 9) +
      sparkle(-50, 76, 7),
    "burst",
  );

  return { ICONS, coin, heartMark, bloom, gift, burst };
})();

if (typeof module !== "undefined") module.exports = Art;
