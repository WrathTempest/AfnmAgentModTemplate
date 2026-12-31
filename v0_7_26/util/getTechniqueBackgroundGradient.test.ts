import { expect, it } from 'vitest';
import { getTechniqueBackgroundGradient } from './getTechniqueBackgroundGradient';
import { elementToColourRaw } from '../types/element';

it('renders all three school colours in equal circular segments', () => {
  const gradient = getTechniqueBackgroundGradient({
    name: 'Test',
    icon: '',
    type: ['weapon', 'cloud', 'fist'],
    effects: [],
  });
  expect(gradient).toContain('data:image/svg+xml,');
  const svg = decodeURIComponent(gradient.split('data:image/svg+xml,')[1].split('"')[0]);
  for (const school of ['weapon', 'cloud', 'fist'] as const) {
    expect(svg).toContain(`fill="${elementToColourRaw[school]}"`);
  }
});

it('preserves the existing dual-school and origin backgrounds', () => {
  const dual = getTechniqueBackgroundGradient({
    name: 'Test',
    icon: '',
    type: ['weapon', 'fist'],
    effects: [],
  });
  expect(dual).toContain('linear-gradient(to bottom right');
  expect(dual).toContain('0% 50%');
  expect(
    getTechniqueBackgroundGradient({ name: 'Test', icon: '', type: 'origin', effects: [] }),
  ).toBe('radial-gradient(cyan 10%, white 60%, black)');
});

it('uses circular segments for three or more schools and diagonal halves for two', () => {
  const schools = ['blood', 'blossom', 'fist', 'cloud', 'weapon', 'celestial'] as const;
  for (let count = 2; count <= schools.length; count++) {
    const selected = schools.slice(0, count).sort();
    const gradient = getTechniqueBackgroundGradient({
      name: 'Test',
      icon: '',
      type: selected,
      effects: [],
    });
    if (count === 2) {
      expect(gradient).toBe(
        `radial-gradient(transparent 40%, black), linear-gradient(to bottom right, ${elementToColourRaw[selected[0]]} 0% 50%, ${elementToColourRaw[selected[1]]} 50% 100%)`,
      );
    } else {
      const svg = decodeURIComponent(gradient.split('data:image/svg+xml,')[1].split('"')[0]);
      expect(svg.match(/<path /g)).toHaveLength(count - 1);
      for (const school of selected) {
        expect(svg).toContain(`fill="${elementToColourRaw[school]}"`);
      }
    }
  }
});
