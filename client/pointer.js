/**
 * The pointer is calm, almost all of the time. Then, for no reason and with no
 * warning, it has a fit: it tears into pixels, swells, freezes, goes missing
 * for an instant — and pulls itself together as if nothing had happened.
 *
 * It stays a native cursor all through it, a different `cursor: url()` per
 * frame, rather than an element chasing the mouse: a drawn one always trails
 * behind the hand, and would have to do so for the whole visit in order to
 * misbehave for one second of it. The calm pointer is in `style.css`; a fit
 * only puts another image in front of it, through `--pointer-spasm`.
 */

// How long it behaves between one fit and the next. Wide enough apart that you
// have stopped expecting it, and never on a beat you could learn.
const SPASM_REST_MS = [25000, 80000];

// The fit, as [how bad, for how long]. 0 is the calm pointer showing through,
// null is no pointer at all. Two twitches you could think you imagined, the
// crisis, a frame that hangs, the void, and the aftershocks.
const SPASM_SCRIPT = [
  [0.15, 60], [0, 170], [0.3, 50], [0, 90],
  [0.6, 50], [0.8, 50], [1, 60], [0.7, 40], [1, 60], [0.9, 50], [1, 190],
  [null, 80],
  [1, 50], [0.8, 60], [0.5, 60], [0, 110],
  [0.4, 50], [0, 200], [0.15, 60],
];

// A frame is a square of 48x48 cells of 2px. 96px leaves the pixels room to
// fly, and stays under the 128px past which browsers refuse a cursor.
const SPASM_CELL = 2;
const SPASM_CELLS = 48;
// Where the tip sits in the frame, in cells: off centre, so that the body of
// the pointer, which hangs down and to the right of it, is what is centred.
const SPASM_TIP = [19, 16];

// The same shapes as in `style.css`, in px from the point that clicks.
const POINTER_OUTLINE = [[0, 0], [15, 15.6], [0, 21]];
const POINTER_HOLE = [[2.8, 7], [9.8, 14.6], [2.8, 17.2]];
// Blocks of the hand, as [x, y, width, height]. The corners the calm one has
// rounded off are left square: they are smaller than a cell.
const POINTER_HAND = [
  [-1, 0, 3, 12], [3, 8, 3, 4], [7, 8, 3, 4], [11, 8, 3, 4],
  [-4, 12, 3, 8], [11, 13, 3, 7],
  [-1, 20, 12, 3],
];

const isInsideTriangle = ([a, b, c], x, y) => {
  const side = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  return side(a, b) >= 0 && side(b, c) >= 0 && side(c, a) >= 0;
};

const isTriangleInk = (x, y) => (
  isInsideTriangle(POINTER_OUTLINE, x, y) && !isInsideTriangle(POINTER_HOLE, x, y)
);

const isHandInk = (x, y) => (
  POINTER_HAND.some(([left, top, width, height]) => (
    x >= left && x < left + width && y >= top && y < top + height
  ))
);

const randomBetween = (min, max) => min + Math.random() * (max - min);
const randomInt = (min, max) => Math.floor(randomBetween(min, max + 1));

/**
 * One frame of the fit, drawn from scratch every time so that no two are alike.
 * Returned as a painter that takes the shape to break: triangle and hand have
 * to break the same way, or crossing a link mid-fit would jump to another fit.
 */
const createSpasmFrame = (violence) => {
  // The picture slips sideways in bands, the way a signal losing sync does.
  const slips = [];
  while (slips.length < SPASM_CELLS) {
    const isTorn = Math.random() < 0.25 + violence * 0.5;
    const slip = isTorn ? Math.round(randomBetween(-1, 1) * (1 + violence * 11)) : 0;
    const height = randomInt(1, 4);
    for (let i = 0; i < height; i += 1) slips.push(slip);
  }

  const swell = violence > 0.5 ? randomBetween(1, 1 + violence * 1.3) : 1;
  const coarseness = violence > 0.5 ? randomInt(1, 3) : 1;
  const split = Math.ceil(violence * 4);

  // Red and leaf are near enough opposites to come apart like the two halves
  // of a 3D picture seen without the glasses.
  const layers = [
    { colour: '#2a7061', dx: -split, dy: randomInt(-1, 1) },
    { colour: '#3a3532', dx: split, dy: randomInt(-1, 1) },
    { colour: '#f71735', dx: 0, dy: 0 },
  ];

  const debris = Array.from({ length: Math.round(violence * violence * 26) }, () => ({
    colour: ['#f71735', '#f71735', '#f71735', '#3a3532', '#2a7061', '#f3ece3'][randomInt(0, 5)],
    // Two draws averaged: thick around the pointer, thinning out to the edges.
    x: Math.round((randomBetween(0, 40) + randomBetween(0, 40)) / 2),
    y: Math.round((randomBetween(0, 46) + randomBetween(0, 46)) / 2),
    width: randomInt(1, 7),
    height: randomInt(1, 2),
  }));

  return (isInk) => {
    const paths = layers.map(({ colour, dx, dy }) => {
      let d = '';
      for (let row = 0; row < SPASM_CELLS; row += 1) {
        let start = null;
        for (let column = 0; column <= SPASM_CELLS; column += 1) {
          const snap = (cell) => (
            (Math.floor(cell / coarseness) + 0.5) * coarseness * SPASM_CELL / swell
          );
          const isPainted = column < SPASM_CELLS && isInk(
            snap(column - SPASM_TIP[0] - dx - slips[row]),
            snap(row - SPASM_TIP[1] - dy),
          );
          if (isPainted && start === null) start = column;
          if (!isPainted && start !== null) {
            d += `M${start} ${row}h${column - start}v1h${start - column}z`;
            start = null;
          }
        }
      }
      return `<path fill='${colour}' d='${d}'/>`;
    });

    const blocks = debris.map(({ colour, x, y, width, height }) => (
      `<path fill='${colour}' d='M${x} ${y}h${width}v${height}h${-width}z'/>`
    ));

    return toSpasmImage(paths.concat(blocks).join(''));
  };
};

const toSpasmImage = (content) => {
  const size = SPASM_CELL * SPASM_CELLS;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'`
    + ` viewBox='0 0 ${SPASM_CELLS} ${SPASM_CELLS}' shape-rendering='crispEdges'>${content}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}`;
};

// A cursor image that is not ready is skipped, not waited for, and a frame
// lasts less than a wait: every one of them is loaded before the fit begins.
const loadSpasmImage = (url) => new Promise((resolve) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(image);
  image.src = url;
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const showSpasmFrame = (frame) => {
  const { style } = document.documentElement;
  ['--pointer-spasm', '--pointer-link-spasm'].forEach((property, index) => {
    if (!frame) {
      style.removeProperty(property);
      return;
    }
    const [x, y] = SPASM_TIP.map((cells) => cells * SPASM_CELL);
    // The comma is part of the value: the calm pointer follows it in the list,
    // for when the browser will not let one this big near the window's edge.
    style.setProperty(property, `url("${frame[index].src}") ${x} ${y},`);
  });
};

const playPointerSpasm = async () => {
  const frames = await Promise.all(SPASM_SCRIPT.map(([violence]) => {
    if (violence === 0) return null;
    const paint = violence === null ? () => toSpasmImage('') : createSpasmFrame(violence);
    return Promise.all([paint(isTriangleInk), paint(isHandInk)].map(loadSpasmImage));
  }));

  for (let i = 0; i < frames.length; i += 1) {
    showSpasmFrame(frames[i]);
    await wait(SPASM_SCRIPT[i][1]);
  }
  showSpasmFrame(null);
};

const keepPointerUneasy = async () => {
  while (true) {
    await wait(randomBetween(...SPASM_REST_MS));
    // Asked every time rather than once: a mouse can be plugged in, and the
    // motion setting changed, with the page open.
    const hasPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hasPointer && !document.hidden && !prefersReducedMotion()) {
      await playPointerSpasm();
    }
  }
};

keepPointerUneasy();
