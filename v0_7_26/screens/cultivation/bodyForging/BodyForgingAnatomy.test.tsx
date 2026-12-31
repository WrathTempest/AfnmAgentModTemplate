// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BreakthroughState } from '../../../types/breakthrough';
import { BodyForgingAnatomy } from './BodyForgingAnatomy';

vi.mock('./bodyForgingShader', () => ({}));
vi.mock('../../../components/game/AvatarCanvas', () => ({
  AvatarCanvas: ({ currentImage, effect }: { currentImage: string; effect?: string }) => (
    <img src={currentImage} alt="" data-effect={effect} />
  ),
}));
afterEach(cleanup);

const forging: BreakthroughState['bodyForging'] = {
  forging: {
    count: 2,
    forgedStats: {
      eyes: true,
      muscles: true,
      meridians: false,
      dantian: false,
      digestion: false,
      flesh: false,
    },
  },
};

describe('forged anatomy in awakening view', () => {
  it('uses meridian energy flow for forged anatomy in the opened view', () => {
    const { container } = render(
      <BodyForgingAnatomy female={false} forging={forging} animate forgedOnly energyFlow />,
    );
    expect(container.querySelectorAll('[data-anatomy-layer="eyes"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-anatomy-layer="muscles"]')).toHaveLength(2);
    expect(container.querySelector('[data-anatomy-layer="dantian"]')).toBeNull();
    expect(container.querySelector('[data-anatomy-layer="flesh"]')).toBeNull();
    expect(container.querySelector('[data-effect="meridianEnergyFlow"]')).not.toBeNull();
    expect(container.querySelector('[data-effect^="bodyForging:"]')).toBeNull();
  });

  it('unfurls forged fibres with the opening shader during the meridian pulse', () => {
    const { container } = render(
      <BodyForgingAnatomy
        female={false}
        forging={forging}
        animate
        forgedOnly
        energyFlow
        openingReveal
      />,
    );
    expect(container.querySelector('[data-effect="meridianEnergyOpening"]')).not.toBeNull();
    expect(container.querySelector('[data-effect="meridianEnergyFlow"]')).toBeNull();
  });

  it('keeps the fire shader in Body Forging', () => {
    const { container } = render(<BodyForgingAnatomy female={false} forging={forging} animate />);
    expect(container.querySelector('[data-effect="bodyForging:eyes"]')).not.toBeNull();
    expect(container.querySelector('[data-effect="meridianEnergyFlow"]')).toBeNull();
  });

  it('renders static artwork when animation is disabled', () => {
    const { container } = render(
      <BodyForgingAnatomy female forging={forging} animate={false} forgedOnly energyFlow />,
    );
    expect(container.querySelector('[data-effect]')).toBeNull();
    expect(container.querySelector('[data-anatomy-layer="eyes"]')).not.toBeNull();
  });

  it('retains the unselected anatomy in the original Body Forging view', () => {
    const { container } = render(<BodyForgingAnatomy female forging={forging} animate={false} />);
    expect(container.querySelector('[data-anatomy-layer="dantian"]')).not.toBeNull();
    expect(container.querySelector('[data-anatomy-layer="flesh"]')).not.toBeNull();
  });
});
