// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { stabilizingCircuitBuff } from '../../data/crafting/dropletActions/stabilizingCircuit';
import { CraftingBuffIconSegments } from './CraftingBuffIconSegments';
import type { CraftingBuff } from '../../types/craftingBuff';

it('dims the completed action colours and relights them when the circuit resets', () => {
  const ring = (internalState?: Record<string, number>) => (
    <CraftingBuffIconSegments buff={{ ...stabilizingCircuitBuff, internalState }} />
  );
  const { container, rerender } = render(ring());
  const lit = () =>
    Array.from(container.querySelectorAll('path[opacity="1"]'), (path) =>
      path.getAttribute('fill'),
    );

  expect(lit()).toEqual(['lime', 'yellow', '#c71ec1', 'cyan']);
  rerender(ring({ refineC: 1, supportC: 1 }));
  expect(lit()).toEqual(['lime', 'yellow']);
  rerender(ring({ refineC: 1, supportC: 1, stabC: 1 }));
  expect(lit()).toEqual(['lime']);
  rerender(ring({ fusionC: 1 }));
  expect(lit()).toEqual(['yellow', '#c71ec1', 'cyan']);
  rerender(ring({ fusionC: 0, refineC: 0, supportC: 0, stabC: 0 }));
  expect(lit()).toEqual(['lime', 'yellow', '#c71ec1', 'cyan']);
});

it('renders custom segment counts, colours and counter values from a mod buff', () => {
  const buff: CraftingBuff = {
    name: 'mod.prism',
    icon: 'file:///mods/prism.png',
    stacks: 1,
    canStack: false,
    stats: undefined,
    effects: [],
    displayLocation: 'avatar',
    internalState: { charge: 3 },
  };
  const renderSegments = (iconSegments?: CraftingBuff['iconSegments']) => (
    <CraftingBuffIconSegments buff={{ ...buff, iconSegments }} />
  );
  const { container, rerender } = render(renderSegments());
  expect(container.querySelector('svg')).toBeNull();
  const charged = { stateKey: 'charge', litAt: 3, color: 'coral' };
  rerender(renderSegments([charged]));
  const fullCircle = container.querySelector('path')?.getAttribute('d');
  expect(container.querySelector('path[fill="coral"]')?.getAttribute('opacity')).toBe('1');

  rerender(renderSegments([charged, { ...charged, litAt: 2 }, { ...charged, litAt: 1 }]));
  const sectors = [...container.querySelectorAll('path')];
  expect(sectors.map((path) => path.getAttribute('opacity'))).toEqual(['1', '0', '0']);
  expect(sectors[0].getAttribute('d')).not.toBe(fullCircle);
  expect(sectors[2].getAttribute('transform')).toBe('rotate(240 50 50)');
});
