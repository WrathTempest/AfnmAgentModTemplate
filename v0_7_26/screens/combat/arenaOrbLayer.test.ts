// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { findArenaOrbGroup } from './arenaOrbLayer';

afterEach(() => document.body.replaceChildren());

it('finds the orb overlay next to the nested combat canvas', () => {
  const layer = document.createElement('div');
  layer.dataset.combatArenaLayer = 'true';
  const tooltipContent = document.createElement('div');
  const canvasContainer = document.createElement('div');
  const canvas = document.createElement('canvas');
  canvasContainer.append(canvas);
  tooltipContent.append(canvasContainer);
  const orbGroup = document.createElement('div');
  orbGroup.dataset.arenaOrbs = 'player';
  layer.append(tooltipContent, orbGroup);
  document.body.append(layer);

  expect(findArenaOrbGroup(canvas, 'player')).toBe(orbGroup);
});
