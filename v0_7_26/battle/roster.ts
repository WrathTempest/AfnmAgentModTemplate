import type { BattleArtLoadout, BattleRosterUnit } from '../types/battle';
import { battleArtMap } from '../data/battleArts/battleArts';
import { battleSchoolImages } from './schoolImages';
import { battleKnowledge, battleSchools } from './content';
import { getBattleArtResource } from './targetting';
import { battleArtRosterName, migrateFateArt } from './fateMigration';
import { tr } from '../util/translation';

/** Temporary testing roster, independent of the sect's disciples. */
export function getBattleRoster(loadouts: Record<string, BattleArtLoadout>): BattleRosterUnit[] {
  return battleSchools.flatMap((school) => {
    const arts = battleKnowledge(school)
      .map((name) => battleArtMap[name])
      .filter((art) => art.type === 'martial' || art.type === 'special');
    return arts
      .filter((art) => art.type === 'martial')
      .flatMap((martial) =>
        arts
          .filter(
            (art) =>
              art.type === 'special' &&
              art.costs?.some((cost) => cost.resource === getBattleArtResource(martial)),
          )
          .flatMap((special) =>
            Array.from({ length: 3 }, (_, index): BattleRosterUnit => {
              const id = `battle-test-${battleArtRosterName(martial)}-${battleArtRosterName(special)}-${index}`;
              const equipped = loadouts[id] ?? { martial, special };
              return {
                id,
                source: 'sectMember',
                sourceId: id,
                unit: {
                  name: `${martial.name} / ${special.name} ${index + 1}`,
                  displayName: tr('{martial} / {special} {number}', {
                    martial: martial.displayName ?? tr(martial.name, undefined, 'technique'),
                    special: special.displayName ?? tr(special.name, undefined, 'technique'),
                    number: index + 1,
                  }),
                  realm: 'pillarCreation',
                  primarySchool: school,
                  image: battleSchoolImages[school],
                  arts: {
                    martial:
                      battleArtMap[migrateFateArt(equipped.martial, battleArtMap).name] ?? martial,
                    special: equipped.special
                      ? (battleArtMap[migrateFateArt(equipped.special, battleArtMap).name] ??
                        special)
                      : undefined,
                  },
                },
                knownArts: arts.map((art) => art.name),
                unlockedSlots: ['martial', 'special'],
                availability: 'available',
              };
            }),
          ),
      );
  });
}
