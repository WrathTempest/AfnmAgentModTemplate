// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { MemoSpinningGlow } from './SpinningGlow';
import { VfxContext, VfxContextProps } from '../../components/contexts/vfx/vfxContext';

const renderWithQuality = (quality: VfxContextProps['quality'] | undefined) => {
  const value: VfxContextProps = {
    quality: quality as VfxContextProps['quality'],
    setQuality: () => {},
    accessibilityMode: false,
    setAccessibilityMode: () => {},
  };

  return render(
    createElement(
      VfxContext.Provider,
      { value },
      createElement(MemoSpinningGlow),
    ),
  );
};

afterEach(cleanup);

describe('SpinningGlow (issue #9955): undefined vfx quality must not crash', () => {
  it('does not throw when the persisted vfx quality is undefined', () => {
    expect(() => renderWithQuality(undefined)).not.toThrow();
  });

  it('does not throw when the persisted vfx quality is an unknown token', () => {
    expect(() => renderWithQuality('ultra' as unknown as VfxContextProps['quality'])).not.toThrow();
  });

  it('renders content for a recognised quality', () => {
    renderWithQuality('medium');
    expect(document.querySelectorAll('div').length).toBeGreaterThan(0);
  });
});
