import { describe, expect, it } from 'vitest';

import {
  PUNISHING_COMPLEXITY,
  SIMPLE_COMPLEXITY,
  complexityColour,
  complexityColourThemed,
  complexityLabel,
  complexitySigned,
  complexityTone,
} from './complexityTone';

describe('complexityTone', () => {
  it('calls the cheap working simple and the dear one punishing', () => {
    expect(complexityTone(0.6)).toBe('simple');
    expect(complexityTone(SIMPLE_COMPLEXITY)).toBe('simple');
    expect(complexityTone(1.0)).toBe('ordinary');
    expect(complexityTone(PUNISHING_COMPLEXITY)).toBe('punishing');
    expect(complexityTone(1.8)).toBe('punishing');
  });
});

const channels = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** How far a colour has travelled from the neutral cream, in plain channel distance. */
const distanceFromNeutral = (hex: string): number => {
  const [r, g, b] = channels(hex);
  return Math.abs(r - 230) + Math.abs(g - 218) + Math.abs(b - 178);
};

describe('complexityColour', () => {
  it('runs the ends of the board out to full green and full red', () => {
    // The board is pure cost, so a low figure is the harmony to want. Colouring it the other
    // way round tells the player the cheap working is the one to avoid.
    expect(complexityColour(0.6)).toBe('#7dff8a');
    expect(complexityColour(1.8)).toBe('#ff7a6b');
  });

  it('leaves only the usual difficulty uncoloured', () => {
    expect(complexityColour(1)).toBe('#e6dab2');
  });

  it('colours every harmony that is off the usual difficulty, however small the margin', () => {
    // A figure a hair off the usual difficulty is still cheaper or dearer, and a colour that
    // faded to nothing at the middle would leave the player reading figures to tell which.
    const [, easyGreen] = channels(complexityColour(0.99));
    const [hardRed, , hardBlue] = channels(complexityColour(1.01));
    expect(easyGreen).toBeGreaterThan(218);
    expect(hardRed - hardBlue).toBeGreaterThan(230 - 178);
    expect(distanceFromNeutral(complexityColour(0.99))).toBeGreaterThan(40);
    expect(distanceFromNeutral(complexityColour(1.01))).toBeGreaterThan(40);
  });

  it('deepens the further from the usual difficulty a harmony sits', () => {
    const easier = [0.95, 0.85, 0.75, 0.6].map((c) => distanceFromNeutral(complexityColour(c)));
    const harder = [1.1, 1.3, 1.5, 1.8].map((c) => distanceFromNeutral(complexityColour(c)));
    for (let i = 1; i < easier.length; i++) expect(easier[i]).toBeGreaterThan(easier[i - 1]);
    for (let i = 1; i < harder.length; i++) expect(harder[i]).toBeGreaterThan(harder[i - 1]);
  });
});

describe('complexityColourThemed', () => {
  it('keeps the neutral cream in dark mode and swaps it for a dark brown in light mode', () => {
    expect(complexityColourThemed(1, true)).toBe('#e6dab2');
    expect(complexityColourThemed(1, false)).toBe('#3E2723');
  });

  it('passes the green and red ends of the ramp through unchanged in either theme', () => {
    expect(complexityColourThemed(0.6, true)).toBe(complexityColour(0.6));
    expect(complexityColourThemed(0.6, false)).toBe(complexityColour(0.6));
    expect(complexityColourThemed(1.8, true)).toBe(complexityColour(1.8));
    expect(complexityColourThemed(1.8, false)).toBe(complexityColour(1.8));
  });
});

describe('complexityLabel', () => {
  it('reads a multiplier as the difficulty it actually is', () => {
    expect(complexityLabel(1.2)).toBe('20% harder');
    expect(complexityLabel(0.7)).toBe('30% easier');
    // A noun phrase, because it drops into "the craft is {difficulty}" where "as usual" read
    // as broken English.
    expect(complexityLabel(1)).toBe('usual difficulty');
  });

  it('rounds to whole percent, since the board is drawn to one decimal', () => {
    expect(complexityLabel(1.75)).toBe('75% harder');
    expect(complexityLabel(0.6)).toBe('40% easier');
  });
});

describe('complexitySigned', () => {
  it('fits the same figure into the bracket board', () => {
    expect(complexitySigned(1.2)).toBe('+20%');
    expect(complexitySigned(0.7)).toBe('-30%');
    expect(complexitySigned(1)).toBe('usual');
  });
});
