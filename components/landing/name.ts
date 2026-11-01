// The name the journey opens on, drawn as block letters on a 10-unit cap height. They are shapes
// rather than type, so the first-paint poster and the 3D scene match exactly and neither waits on a font.

type Point = [number, number];
type Letter = { width: number; shapes: Point[][]; drips: number[] };

const LETTERS: Record<string, Letter> = {
  K: {
    width: 6.2,
    shapes: [[[0, 0], [2, 0], [2, 4], [4, 0], [6.2, 0], [3.6, 5], [6.2, 10], [4, 10], [2, 6], [2, 10], [0, 10]]],
    drips: [1, 5],
  },
  A: {
    width: 6,
    shapes: [
      [[0, 10], [0, 2], [2, 0], [4, 0], [6, 2], [6, 10], [4, 10], [4, 6.6], [2, 6.6], [2, 10]],
      [[2, 2.8], [2.8, 2], [3.2, 2], [4, 2.8], [4, 4.6], [2, 4.6]],
    ],
    drips: [1, 5],
  },
  R: {
    width: 6.2,
    shapes: [
      [[0, 0], [4.2, 0], [6, 1.8], [6, 4], [4.7, 5.4], [6.2, 10], [4, 10], [2.8, 6.4], [2, 6.4], [2, 10], [0, 10]],
      [[2, 2], [3.4, 2], [4, 2.6], [4, 3.8], [3.4, 4.4], [2, 4.4]],
    ],
    drips: [1, 5],
  },
  N: {
    width: 6,
    shapes: [[[0, 10], [0, 0], [2, 0], [4, 5], [4, 0], [6, 0], [6, 10], [4, 10], [2, 5], [2, 10]]],
    drips: [1, 5],
  },
  B: {
    width: 6,
    shapes: [
      [[0, 0], [4.2, 0], [6, 1.8], [6, 3.6], [4.8, 5], [6, 6.4], [6, 8.2], [4.2, 10], [0, 10]],
      [[2, 2], [3.4, 2], [4, 2.6], [4, 3.4], [3.4, 4], [2, 4]],
      [[2, 6], [3.4, 6], [4, 6.6], [4, 7.4], [3.4, 8], [2, 8]],
    ],
    drips: [1, 3],
  },
  H: {
    width: 6,
    shapes: [[[0, 0], [2, 0], [2, 4], [4, 4], [4, 0], [6, 0], [6, 10], [4, 10], [4, 6], [2, 6], [2, 10], [0, 10]]],
    drips: [1, 5],
  },
  D: {
    width: 6,
    shapes: [
      [[0, 0], [4, 0], [6, 2], [6, 8], [4, 10], [0, 10]],
      [[2, 2], [3.2, 2], [4, 2.8], [4, 7.2], [3.2, 8], [2, 8]],
    ],
    drips: [1, 3],
  },
  I: { width: 2, shapes: [[[0, 0], [2, 0], [2, 10], [0, 10]]], drips: [1] },
};

const CAP = 10;
const GAP = 1.1;
const SPACE = 3;
const LEADING = 2.4;

export const NAME_WIDE = ["KARAN BHANDARI"];
export const NAME_TALL = ["KARAN", "BHANDARI"];

// How far above the middle of the screen the name sits, as a share of the viewport height.
// BootName uses this for the 3D name and BootPoster's CSS repeats it (10.9dvh), so the two line up.
export const NAME_RAISE = 0.109;

// Share of the viewport width the name spans
export const nameSpan = (portrait: boolean) => (portrait ? 0.86 : 0.82);

function lineWidth(line: string) {
  return [...line].reduce((w, ch, i) => w + (ch === " " ? SPACE : LETTERS[ch].width) + (i ? GAP : 0), 0);
}

// One SVG path for the whole name (fill it even-odd so the letter counters stay open), plus the
// x positions along its baseline where letters end, for the code to leak from.
export function nameLayout(lines: string[]) {
  const widths = lines.map(lineWidth);
  const width = Math.max(...widths);
  const height = lines.length * CAP + (lines.length - 1) * LEADING;
  let d = "";
  const drips: number[] = [];

  lines.forEach((line, row) => {
    let x = (width - widths[row]) / 2;
    const y = row * (CAP + LEADING);
    [...line].forEach((ch, i) => {
      if (i) x += GAP;
      if (ch === " ") {
        x += SPACE;
        return;
      }
      const letter = LETTERS[ch];
      for (const shape of letter.shapes) {
        d += `M${shape.map(([px, py]) => `${+(x + px).toFixed(2)} ${+(y + py).toFixed(2)}`).join("L")}Z`;
      }
      if (row === lines.length - 1) drips.push(...letter.drips.map((dx) => +(x + dx).toFixed(2)));
      x += letter.width;
    });
  });

  return { d, width, height, drips };
}
