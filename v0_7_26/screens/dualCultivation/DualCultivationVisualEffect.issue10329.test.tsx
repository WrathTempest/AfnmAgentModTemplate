// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';
import DualCultivationVisualEffect from './DualCultivationVisualEffect';

const renderWithVfx = (node: React.ReactNode, quality: 'off' | 'low' | 'medium' | 'high' = 'high') =>
  render(
    <VfxContext.Provider
      value={{
        quality,
        accessibilityMode: false,
        setQuality: () => {},
        setAccessibilityMode: () => {},
      }}
    >
      {node}
    </VfxContext.Provider>,
  );

describe('DualCultivationVisualEffect issue #10329', () => {
  it('does not throw when maxSatisfaction is 0 (satisfaction 0 / max 0)', () => {
    expect(() =>
      renderWithVfx(
        <DualCultivationVisualEffect satisfaction={0} maxSatisfaction={0} animations="" />,
      ),
    ).not.toThrow();
  });

  it('renders without a RangeError when satisfactionPercentage would be NaN', () => {
    const { container } = renderWithVfx(
      <DualCultivationVisualEffect satisfaction={20} maxSatisfaction={0} animations="" />,
    );
    expect(container).toBeDefined();
  });
});
