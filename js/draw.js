// draw.js
// Small helpers for writing SVG drawings as text. Characters and clothes share
// one 300 x 400 drawing, so `both` and `flip` mirror around x = 150.
const Draw = (() => {
  const LINE_WIDTH = 2.6;

  // ---------- Colours ----------

  const channels = (hex) =>
    [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

  function mix(from, to, amount) {
    const target = channels(to);
    return `#${channels(from)
      .map((value, i) => Math.round(value + (target[i] - value) * amount))
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")}`;
  }

  // Shadows lean plum instead of grey, which keeps every colour warm.
  const shade = (color, amount = 0.3) => mix(color, "#4b2a4a", amount);
  const tint = (color, amount = 0.4) => mix(color, "#ffffff", amount);

  // ---------- Shapes ----------

  const round = 'stroke-linejoin="round" stroke-linecap="round"';

  const flat = (d, fill, opacity = 1) =>
    `<path d="${d}" fill="${fill}"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;

  const stroke = (d, color, width = LINE_WIDTH, opacity = 1) =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${round}${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;

  const shape = (d, fill, line = shade(fill, 0.42), width = LINE_WIDTH) =>
    `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="${width}" ${round}/>`;

  const oval = (x, y, rx, ry, fill, line, width = LINE_WIDTH) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${line ? ` stroke="${line}" stroke-width="${width}"` : ""}/>`;

  const circle = (x, y, r, fill, line, width) =>
    oval(x, y, r, r, fill, line, width);

  const group = (content, transform, className) =>
    `<g${className ? ` class="${className}"` : ""}${transform ? ` transform="${transform}"` : ""}>${content}</g>`;

  const flip = (content) => group(content, "translate(300 0) scale(-1 1)");
  const both = (content) => content + flip(content);

  // Overlapping circles that read as one fluffy shape with a single outline.
  const cluster = (circles, fill, line = shade(fill, 0.42)) =>
    circles
      .map(([x, y, r]) => circle(x, y, r + LINE_WIDTH / 2, line))
      .join("") +
    circles.map(([x, y, r]) => circle(x, y, r - LINE_WIDTH / 2, fill)).join("");

  // ---------- Little motifs ----------

  const number = (value) => Math.round(value * 10) / 10;

  function starPath(x, y, r, points = 5, inner = 0.5, turn = 0) {
    const corners = Array.from({ length: points * 2 }, (_, i) => {
      const angle = (Math.PI * i) / points - Math.PI / 2 + turn;
      const reach = i % 2 ? r * inner : r;
      return `${number(x + reach * Math.cos(angle))} ${number(y + reach * Math.sin(angle))}`;
    });
    return `M${corners.join("L")}z`;
  }

  // The thick stroke in the fill's own colour rounds off the points.
  const star = (x, y, r, fill, line) =>
    (line ? shape(starPath(x, y, r), line, line, r * 0.35 + 4.5) : "") +
    shape(starPath(x, y, r), fill, fill, r * 0.35);

  const sparkle = (x, y, r, fill = "#ffffff") =>
    flat(
      `M${x} ${y - r}Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}z`,
      fill,
    );

  function heart(x, y, r, fill, line, width = LINE_WIDTH) {
    const at = (dx, dy) => `${number(x + dx * r)} ${number(y + dy * r)}`;
    const d = `M${at(0, 0.95)}C${at(-1.35, 0)} ${at(-1.05, -0.95)} ${at(-0.48, -0.95)}C${at(-0.18, -0.95)} ${at(0, -0.72)} ${at(0, -0.5)}C${at(0, -0.72)} ${at(0.18, -0.95)} ${at(0.48, -0.95)}C${at(1.05, -0.95)} ${at(1.35, 0)} ${at(0, 0.95)}z`;
    return line ? shape(d, fill, line, width) : flat(d, fill);
  }

  function flower(
    x,
    y,
    r,
    petal,
    center = "#ffd866",
    line = shade(petal, 0.35),
  ) {
    const petals = Array.from({ length: 5 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      return [
        number(x + r * 0.58 * Math.cos(angle)),
        number(y + r * 0.58 * Math.sin(angle)),
        number(r * 0.48),
      ];
    });
    return (
      petals.map(([px, py, pr]) => circle(px, py, pr + 1.3, line)).join("") +
      petals.map(([px, py, pr]) => circle(px, py, pr, petal)).join("") +
      circle(x, y, number(r * 0.34), center)
    );
  }

  const leaf = (x, y, length, angle, fill = "#7cc472") =>
    group(
      shape(
        `M0 0Q${length * 0.5} ${-length * 0.42} ${length} 0Q${length * 0.5} ${length * 0.42} 0 0z`,
        fill,
      ),
      `translate(${x} ${y}) rotate(${angle})`,
    );

  // A ribbon bow. `size` is the length of one loop.
  function bow(x, y, size, fill, { tails = true, angle = 0 } = {}) {
    const line = shade(fill, 0.42);
    const width = number((LINE_WIDTH * 30) / size);
    const loop = `M0 0C-8 -17 -29 -21 -31 -6C-33 10 -14 16 0 2z`;
    const tail = `M-2 3L-17 27L-8 26L-3 33L4 5z`;
    return group(
      (tails ? shape(tail, shade(fill, 0.1), line, width) : "") +
        (tails
          ? group(shape(tail, shade(fill, 0.1), line, width), "scale(-1 1)")
          : "") +
        shape(loop, fill, line, width) +
        group(shape(loop, fill, line, width), "scale(-1 1)") +
        stroke(
          "M-7 -1Q-16 -6 -22 -5M7 -1Q16 -6 22 -5",
          line,
          width * 0.75,
          0.6,
        ) +
        shape(
          "M-6 -6Q0 -9 6 -6Q8 1 6 7Q0 10 -6 7Q-8 1 -6 -6z",
          tint(fill, 0.18),
          line,
          width,
        ),
      `translate(${x} ${y}) rotate(${angle}) scale(${number((size / 30) * 100) / 100})`,
    );
  }

  return {
    mix,
    shade,
    tint,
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
    sparkle,
    heart,
    flower,
    leaf,
    bow,
    number,
  };
})();

if (typeof module !== "undefined") module.exports = Draw;
