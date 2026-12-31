import { expect, it } from 'vitest';
import { unprojectBattlePosition } from '../../../battle/arenaGeometry';
import type { GroundCombatImage } from '../../../types/buff';
import { COMBAT_FIELD_ORIGIN } from './camera';
import { fungalColony } from './fungalColony';

const art: GroundCombatImage = {
  position: 'ground',
  image: 'young',
  scale: 0.4,
  imageOverrides: [{ stacks: 60, image: 'mature' }],
};

it.each([
  { x: 110, y: 425, size: 155, scale: 1 },
  { x: 1480, y: 665, size: 390, scale: 2 },
])(
  'fits all mature fungal patches inside the arena at $scale VFX scale',
  ({ x, y, size, scale }) => {
    const sprites = fungalColony('fungal', 300, art, { x, y }, size * 0.85, scale);
    expect(sprites).toHaveLength(49);
    for (const sprite of sprites) {
      const cos = Math.cos(sprite.angle);
      const sin = Math.sin(sprite.angle);
      for (const signX of [-1, 1]) {
        for (const signY of [-1, 1]) {
          const dx = (signX * sprite.width * scale) / 2;
          const dy = (signY * sprite.height * scale) / 2;
          const point = unprojectBattlePosition(
            {
              x: COMBAT_FIELD_ORIGIN.x + sprite.x + dx * cos - dy * sin,
              y: COMBAT_FIELD_ORIGIN.y + sprite.y + dx * sin + dy * cos,
            },
            { width: 1, depth: 1 },
          );
          for (const coordinate of [point.x, point.y]) {
            expect(coordinate).toBeGreaterThanOrEqual(-1e-8);
            expect(coordinate).toBeLessThanOrEqual(1 + 1e-8);
          }
        }
      }
    }
  },
);

it('keeps established fungal patches rooted as new patches emerge', () => {
  const origin = { x: 110, y: 425 };
  const early = fungalColony('fungal', 30, art, origin, 155 * 0.85, 1);
  const mature = fungalColony('fungal', 300, art, origin, 155 * 0.85, 1);
  expect(early.length).toBeGreaterThan(1);
  expect(early.length).toBeLessThan(mature.length);
  for (const { x, groundY } of early) {
    expect(mature).toContainEqual(expect.objectContaining({ x, groundY }));
  }
});
