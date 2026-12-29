export interface PieceShape {
  name: string;
  markup: string;
}

/** All coordinates live in a 60 x 60 logical tile. */
export const PIECE_SHAPES: readonly PieceShape[] = [
  {
    name: "round",
    markup: '<circle cx="30" cy="30" r="26"/>',
  },
  {
    name: "soft-square",
    markup: '<rect x="4" y="4" width="52" height="52" rx="13"/>',
  },
  {
    name: "diamond",
    markup: '<path d="M30 3 Q33 3 36 6 L54 24 Q57 27 57 30 Q57 33 54 36 L36 54 Q33 57 30 57 Q27 57 24 54 L6 36 Q3 33 3 30 Q3 27 6 24 L24 6 Q27 3 30 3 Z"/>',
  },
  {
    name: "hexagon",
    markup: '<path d="M17 5 Q18 5 19 5.6 L43 18.4 Q45 19.5 45 22 L45 38 Q45 40.5 43 41.6 L19 54.4 Q17 55.5 15 54.4 L7 49.6 Q5 48.5 5 46 L5 14 Q5 11.5 7 10.4 L15 5.6 Q16 5 17 5 Z"/>',
  },
  {
    name: "pebble",
    markup: '<path d="M13 8 C23 3 37 4 47 9 C55 17 56 39 48 50 C38 57 22 56 12 51 C5 43 4 20 13 8 Z"/>',
  },
];

export function shapeSvg(shape: PieceShape, fill: string, opacity = 1): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">` +
      `<g fill="${fill}" opacity="${opacity}">${shape.markup}</g></svg>`,
  );
}
