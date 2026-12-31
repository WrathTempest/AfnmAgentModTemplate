import { afterEach, expect, it, vi } from 'vitest';
import { tournamentEntrants, clearTournamentEntrants } from '../tournament/tournamentEntrants';
import { createInitialSectState } from '../../store/slices/sectSlice';
import { buildGeneratedSectCharacter } from '../../util/sectWorldCharacters';
import { getCharacterStats } from '../../util/getCharacterStats';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { calculateEnemyPower } from '../../util/battleLengthToTTK';
import { getExpectedPower } from '../../util/entityUtils';

vi.mock('./guidanceBuilds.gz?url&inline', async () => {
  const { gzipSync } = await import('node:zlib');
  return {
    default:
      'data:application/gzip;base64,' +
      gzipSync(
        JSON.stringify([
          2,
          ['Wound Gathering'],
          [
            [
              2,
              0,
              [
                [[0, 1, 1, 1], { '0': 'rotation', '1': 0 }],
                [[1, 0, 1, 1], { '0': 'rotation', '1': 1 }],
              ],
              [],
              [],
              {
                clothing: { name: 'Vital Plate+ (II)' },
                talismans: [{ name: 'Metal Shard Talisman (II)' }],
                artefacts: [{ name: 'Hundred Year Blade' }],
              },
            ],
          ],
        ]),
      ).toString('base64'),
  };
});
afterEach(clearTournamentEntrants);

it('reuses a single eligible community style for the entire tournament', () => {
  const field = tournamentEntrants({ tournamentId: 'ru-gong-liangtiao-2', seed: 123 });
  expect(field).toHaveLength(63);
  expect(field.every((fighter) => fighter.playerStyleStances?.[0]?.name === 's0')).toBe(true);
  expect(field.every((fighter) => fighter.realm === 'meridianOpening')).toBe(true);
  for (const fighter of field) {
    const power = calculateEnemyPower(fighter) * (fighter.statMultipliers?.power ?? 1);
    expect(power).toBeCloseTo(getExpectedPower(fighter.realm, fighter.realmProgress) * 1.5);
    expect(fighter.statMultipliers?.hp).toBeUndefined();
  }
});

it('carries the bundled style and its equipment into a generated disciple spar', () => {
  const state = createInitialSectState();
  const base = state.disciples.find((disciple) => disciple.memberType === 'generated');
  if (!base) throw new Error('Missing generated disciple');
  const characters = Array.from({ length: 20 }, (_, index) => {
    const disciple = {
      ...base,
      id: `guidance-library-${index}`,
      realm: 'meridianOpening' as const,
      school: 'blood' as const,
      rank: 'outerDisciple' as const,
    };
    return buildGeneratedSectCharacter(disciple, {
      discipleId: disciple.id,
      location: '',
      encounterCooldowns: {},
      sparCooldown: 0,
    });
  });
  const guided = characters.find((character) =>
    character.definitions[0].stats.some(
      (entry) => entry.stats.playerStyleStances?.[0]?.name === 's0',
    ),
  );
  if (!guided) throw new Error('Missing guided disciple');
  const enemy = getCharacterStats(
    guided,
    { characterData: {}, characterNotifications: [], globalEncounterCooldown: 0 },
    {},
  );
  expect(enemy.playerStyleStances).toHaveLength(2);
  expect(enemy.clothing?.name).toBe('Vital Plate+ (II)');
  expect(enemy.talismans?.map((item) => item.name)).toEqual(['Metal Shard Talisman (II)']);
  expect(createEnemyCombatEntity(enemy, {}).artefacts.map((item) => item.name)).toEqual([
    'Hundred Year Blade',
  ]);
  expect(
    characters.every((character) => character.definitions[0].realm === 'meridianOpening'),
  ).toBe(true);
});
