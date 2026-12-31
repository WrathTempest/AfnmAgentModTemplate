import { RootState } from '../../..';
import { CraftSkillStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { getCraftSkillCap } from '../../../../util/getCraftSkillCap';

export const handleCraftSkill = (
  state: RootState,
  nextEvent: CraftSkillStep,
  flags: Record<string, number>,
) => {
  const player = state.player.player;

  let skillVal = Math.floor(evalExpWithCatch(nextEvent.amount, flags, 1));

  // Cap skill gain so we don't exceed the recipe's cap (or go negative if already over)
  const recipeCap = getCraftSkillCap(nextEvent.realm, nextEvent.realmProgress);
  const remainingRoom = recipeCap - player.socialStats.craftskill;
  skillVal = Math.max(0, Math.min(skillVal, remainingRoom));

  // Only update if there's actually skill to gain
  if (skillVal === 0) {
    state.gameEvent.textHistory.push({
      text: t('Craft Skill already at cap for this realm.'),
      sfx: 'Reputation',
    });
    return;
  }

  state.player.player = { ...state.player.player };
  state.player.player.socialStats = { ...state.player.player.socialStats };
  state.player.player.socialStats.craftskill += skillVal;

  state.gameEvent.textHistory.push({
    text: t('+{skillVal} Craft Skill.', { skillVal: `<num>${skillVal}</num>` }),
    sfx: 'Reputation',
  });
};
