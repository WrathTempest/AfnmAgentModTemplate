// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it } from 'vitest';
import { physicalStatistics } from '../../types/stat';
import { rootReducer } from '../../store';
import { updateBreakthrough, setMeridianAwakening } from '../../store/slices/breakthroughSlice';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getThresholdCombatBuff, getThresholdCraftingBuff } from '../../util/getThresholdBuffs';
import { physicalStatToIcon } from './physicalStatIcons';

const originalEyes = forgedStats.eyes;
afterEach(() => {
  cleanup();
  forgedStats.eyes = originalEyes;
});

describe('forged path icon consistency', () => {
  it('shares each definition icon between the live UI and both buff types', () => {
    const images = new Set<string>();
    for (const stat of physicalStatistics) {
      const Icon = physicalStatToIcon[stat];
      const baseMarkup = document.createElement('div');
      baseMarkup.innerHTML = renderToStaticMarkup(<Icon />);
      expect(baseMarkup.querySelector('image')?.getAttribute('href')).toBe(
        forgedStats[stat].base.icon,
      );
      expect(getThresholdCombatBuff(stat, 'major', 0).buff.icon).toBe(forgedStats[stat].base.icon);
      expect(getThresholdCraftingBuff(stat, 'major', 0).buff.icon).toBe(
        forgedStats[stat].base.icon,
      );
      for (const path of Object.values(forgedStats[stat].paths)) {
        const markup = renderToStaticMarkup(<Icon pathName={path.name} />);
        const element = document.createElement('div');
        element.innerHTML = markup;
        expect(element.querySelector('image')?.getAttribute('href')).toBe(path.icon);
        expect(getThresholdCombatBuff(stat, 'major', 0, path.name).buff.icon).toBe(path.icon);
        expect(getThresholdCraftingBuff(stat, 'major', 0, path.name).buff.icon).toBe(path.icon);
        images.add(path.icon);
      }
    }
    expect(images.size).toBe(18);
  });

  it('renders custom icons from added and replaced definitions', () => {
    const Icon = physicalStatToIcon.eyes;
    const path = {
      ...originalEyes.paths['Heavenjudging Eyes'],
      name: 'Custom Eyes',
      icon: 'custom-eye.png',
    };
    forgedStats.eyes = { ...originalEyes, paths: { ...originalEyes.paths, [path.name]: path } };
    expect(renderToStaticMarkup(<Icon pathName={path.name} />)).toContain('href="custom-eye.png"');
    forgedStats.eyes.paths['Empyrean Eyes'] = {
      ...originalEyes.paths['Empyrean Eyes'],
      icon: 'replacement-eye.png',
    };
    expect(renderToStaticMarkup(<Icon pathName="Empyrean Eyes" />)).toContain(
      'href="replacement-eye.png"',
    );
    forgedStats.eyes = {
      ...forgedStats.eyes,
      base: { ...originalEyes.base, icon: 'replacement-base-eye.png' },
    };
    expect(renderToStaticMarkup(<Icon />)).toContain('href="replacement-base-eye.png"');
    expect(renderToStaticMarkup(<Icon pathName="Missing Eyes" />)).toContain(
      'href="replacement-base-eye.png"',
    );
  });

  it('updates live selected icons while explicit named previews remain independent', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(
      updateBreakthrough({
        previous: {},
        bodyForging: {
          forging: {
            count: 1,
            forgedStats: {
              eyes: true,
              meridians: false,
              dantian: false,
              muscles: false,
              digestion: false,
              flesh: false,
            },
          },
        },
        greaterMeridianOpening: { open: true, count: 0, opened: {} },
      }),
    );
    const Icon = physicalStatToIcon.eyes;
    const { container } = render(
      <Provider store={store}>
        <Icon />
        <Icon pathName="Heavenjudging Eyes" />
      </Provider>,
    );
    act(() => {
      store.dispatch(setMeridianAwakening({ stat: 'eyes', pathName: 'Worldpiercing Eyes' }));
    });
    expect(container.querySelectorAll('svg')[0].getAttribute('data-awakening-path')).toBe(
      'Worldpiercing Eyes',
    );
    expect(container.querySelectorAll('svg')[1].getAttribute('data-awakening-path')).toBe(
      'Heavenjudging Eyes',
    );
  });
});
