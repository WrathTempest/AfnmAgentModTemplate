import { describe, expect, it } from 'vitest';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { teJinshuEcho, teJinshuEchoVI } from './teJinshuEcho';

describe('Te Jinshu’s Blazing Furnace', () => {
  it.each([teJinshuEcho, teJinshuEchoVI])(
    'grants Metal Shards without self-damage in $realm',
    (echo) => {
      const furnace = echo.stances
        .flatMap((stance) => stance.techniques)
        .find((technique) => technique.name === igniteFurnace.name);

      expect(furnace?.effects).toMatchObject([
        {
          kind: 'buffSelf',
          buff: {
            beforeTechniqueEffects: [{ kind: 'buffSelf', buff: { name: 'Metal Shard' } }],
          },
        },
      ]);
    },
  );

  it('preserves the player’s self-damage', () => {
    expect(igniteFurnace.effects[0]).toMatchObject({
      buff: {
        beforeTechniqueEffects: expect.arrayContaining([
          expect.objectContaining({ kind: 'damageSelf' }),
        ]),
      },
    });
  });
});
