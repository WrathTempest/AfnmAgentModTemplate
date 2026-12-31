// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PhaseBarFill } from './phaseBar';

afterEach(cleanup);

describe('combat health fill', () => {
  for (const left of [true, false]) {
    it(`empties both fills after lethal damage on the ${left ? 'player' : 'enemy'} side`, () => {
      const { container, rerender } = render(
        <PhaseBarFill fillPct={100} hue={0} left={left} showAfterimage />,
      );
      const fills = () =>
        Array.from(container.querySelectorAll<HTMLElement>('[style]')).filter((element) =>
          element.style.background.includes('linear-gradient'),
        );
      expect(fills().map((element) => element.style.width)).toEqual(['100%', '100%']);

      for (const hp of [-35, -16_470_000]) {
        rerender(<PhaseBarFill fillPct={(hp / 6000) * 100} hue={0} left={left} showAfterimage />);
        expect(fills().map((element) => element.style.transform)).toEqual([
          'scaleX(0)',
          'scaleX(0)',
        ]);
      }
    });
  }
});
