import { expect, it } from 'vitest';
import { describeBattleEffects } from './describeArt';
import { chainLightning } from '../data/battleArts/cloud/stormCanopy/specials/chainLightning';

it.each([
  { retention: 0.875, percentage: '12.5' },
  { retention: 0.8, percentage: '20' },
])('shows exact chain falloff for retention $retention', ({ retention, percentage }) => {
  const art = structuredClone(chainLightning);
  for (const effect of art.effects)
    if (effect.kind === 'damage' && effect.chain) effect.chain.damageMultiplier = retention;
  const lines = describeBattleEffects(
    art.effects,
    { get: (key) => (key === 'power' ? 100 : 0), getObject: () => undefined },
    { art },
  ).join(' ');
  expect(lines).toContain(`Each chain deals <num>${percentage}%</num> less damage.`);
});
