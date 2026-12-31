import { expect, it } from 'vitest';
import { rainDropProgress, rainVertexData, rainTimePeriod } from './rainMotion';

it('preserves the rain CSS timeline, negative delays and linear movement across cycles', () => {
  expect(rainDropProgress(0, 500, -5125)).toBe(0.25);
  expect(rainDropProgress(125, 500, -5125)).toBe(0.5);
  expect(rainDropProgress(375, 500, -5125)).toBe(0);
  expect(rainDropProgress(500000125, 500, -5125)).toBe(0.5);
  for (const duration of [300, 450, 700]) {
    for (const delay of [-5000, -12345, -30000]) {
      for (const time of [0, 16.7, 20000]) {
        const expected = ((time - delay) / duration) % 1;
        expect(rainDropProgress(time, duration, delay)).toBeCloseTo(expected, 8);
      }
    }
  }
});

it('packs the original trajectory into GPU quads and wraps without a long-session jump', () => {
  const data = rainVertexData([{ startX: 10, endX: 40, duration: 450, delay: -5125 }]);
  expect(data).toHaveLength(36);
  const life = data[4];
  const phase = data[5];
  expect(life).toBeCloseTo(0.45, 3);
  expect(rainTimePeriod / life).toBeCloseTo(Math.round(rainTimePeriod / life), 3);
  for (let vertex = 0; vertex < 6; vertex++) {
    expect(data.slice(vertex * 6 + 2, vertex * 6 + 4)).toEqual(new Float32Array([10, 30]));
    expect(data[vertex * 6 + 4]).toBe(life);
    expect(data[vertex * 6 + 5]).toBe(phase);
  }
});
