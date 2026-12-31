import {
  battleCrystalOffers,
  battleCrystalPool,
  lockedBattleCrystalArts,
} from '../../../../battle/playerProgression';
import { sectBattleLifesavingQuest } from '../../../../data/quests/sectBattles/bringThemHome';
import { sectBattleFinisherQuest } from '../../../../data/quests/sectBattles/theDecisiveMoment';
import type { TechniqueCrystalItem } from '../../../../types/item';
import { t } from '../../../../util/translation';

export const crystalSchool = (item: TechniqueCrystalItem) =>
  battleCrystalOffers.find((entry) => entry.crystal.name === item.name)?.school;

export function battleCrystalPreview(
  selection: TechniqueCrystalItem[],
  known: readonly string[],
  flags: Record<string, number>,
) {
  // All schools share the same neutral fallback. Account for each art just once.
  const seen = [...known];
  let eligible = false;
  let lifesaving = false;
  let finisher = false;
  for (const item of selection) {
    const school = crystalSchool(item);
    if (!school) continue;
    eligible = true;
    for (let i = 0; i < item.stacks; i++) {
      const [art] = battleCrystalPool(school, seen, flags);
      if (!art) break;
      seen.push(art.name);
    }
    for (const art of lockedBattleCrystalArts(school, seen, flags)) {
      if (art.type === 'lifesaving') lifesaving = true;
      if (art.type === 'finisher') finisher = true;
    }
  }
  const count = seen.length - known.length;
  return {
    count,
    eligible,
    hint: !count && (lifesaving || finisher) && (
      <>
        {lifesaving && (
          <div>
            {t('Lifesaving arts require completing "{quest}".', {
              quest: t(sectBattleLifesavingQuest.displayName ?? sectBattleLifesavingQuest.name),
            })}
          </div>
        )}
        {finisher && (
          <div>
            {t('Finisher arts require completing "{quest}".', {
              quest: t(sectBattleFinisherQuest.displayName ?? sectBattleFinisherQuest.name),
            })}
          </div>
        )}
      </>
    ),
  };
}
