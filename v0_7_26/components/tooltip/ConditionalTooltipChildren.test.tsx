import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import type { Buff } from '../../types/buff';
import type { Technique } from '../../types/technique';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { rootReducer } from '../../store';
import { BuffTooltip } from './BuffTooltip';
import { TechniqueTooltip } from './TechniqueTooltip';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';
import { plantIronthorn } from '../../data/techniques/blossom/manual/3/plantIronthorn';

const makeBuff = (name: string): Buff => ({
  name,
  icon: '',
  canStack: false,
  stacks: 1,
  stats: undefined,
});

const renderInline = (child: React.ReactNode): string => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
  return renderToStaticMarkup(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(GameTooltipContext.Provider, { value: INLINE_TOOLTIP_CONTEXT }, child),
    ),
  );
};

describe('conditional tooltip children', () => {
  it('shows the mature Ironthorn without growing or ingredient buff tooltips', () => {
    const entity = createDefaultEntity();
    entity.realm = 'bodyForging';
    const markup = renderInline(
      <TechniqueTooltip technique={plantIronthorn} entity={entity} opponent={undefined} />,
    );
    expect(markup).toContain('Ironthorn');
    expect(markup).not.toContain('Growing Ironthorn');
    expect(markup).not.toContain('Absorbs newly generated blossoms until fully grown');
    expect(markup).not.toContain('losing <');
  });

  it('renders buff child-tooltip images and only matching child buffs', () => {
    const buff: Buff = {
      ...makeBuff('Parent buff'),
      childTooltips: [
        {
          condition: '1',
          title: 'Illustrated child',
          body: 'Child body',
          image: '/child-tooltip.png',
        },
      ],
      childBuffs: [
        { condition: '1', buff: makeBuff('Visible linked buff') },
        { condition: '0', buff: makeBuff('Hidden linked buff') },
      ],
    };

    const markup = renderInline(<BuffTooltip buff={buff} entity={createDefaultEntity()} />);

    expect(markup).toContain('src="/child-tooltip.png"');
    expect(markup).toContain('Illustrated child');
    expect(markup).toContain('Child body');
    expect(markup).toContain('Visible linked buff');
    expect(markup).not.toContain('Hidden linked buff');
  });

  it('renders technique child-tooltip images and only matching child buffs', () => {
    const technique: Technique = {
      name: 'Parent technique',
      icon: '',
      type: 'none',
      effects: [],
      childTooltips: [
        {
          condition: '1',
          title: 'Technique child',
          body: 'Technique child body',
          image: '/technique-child-tooltip.png',
        },
      ],
      childBuffs: [
        { condition: '1', buff: makeBuff('Visible technique buff') },
        { condition: '0', buff: makeBuff('Hidden technique buff') },
      ],
    };

    const entity = createDefaultEntity();
    const markup = renderInline(
      <TechniqueTooltip technique={technique} entity={entity} opponent={undefined} />,
    );

    expect(markup).toContain('src="/technique-child-tooltip.png"');
    expect(markup).toContain('Technique child');
    expect(markup).toContain('Technique child body');
    expect(markup).toContain('Visible technique buff');
    expect(markup).not.toContain('Hidden technique buff');
  });
});
