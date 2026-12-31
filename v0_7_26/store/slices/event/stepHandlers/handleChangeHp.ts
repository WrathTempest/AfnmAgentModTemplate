import { RootState } from '../../..';
import { ChangeHpStep } from '../../../../types/event';
import { createPlayerCombatEntity } from '../../../../util/createPlayerCombatEntity';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { formatNumber } from '../../../../util/formatNumber';
import { getVariablesFromEntity } from '../../../../util/getVariablesFromEntity';
import { t } from '../../../../util/translation';

export const handleChangeHp = (
  state: RootState,
  nextEvent: ChangeHpStep,
  flags: Record<string, number>,
) => {
  const combatState = createPlayerCombatEntity(state.player.player, state.breakthrough);
  const maxhp = getVariablesFromEntity(combatState).get('maxhp') ?? combatState.stats.maxhp;
  const flagsWithMaxhp = {
    ...flags,
    maxhp,
    hp: state.player.player.hp,
  };

  const hpChange = Math.floor(evalExpWithCatch(nextEvent.amount, flagsWithMaxhp, 1));
  const previousHp = state.player.player.hp;

  state.player.player = { ...state.player.player };
  state.player.player.hp += hpChange;

  if (hpChange < 0) {
    if (state.player.player.hp < 1) {
      state.player.player.hp = 1;
    }

    state.gameEvent.textHistory.push({
      text: t('You take <num>{amount}</num> damage.', {
        amount: formatNumber(previousHp - state.player.player.hp),
      }),
      sfx: 'Hit',
    });
  } else {
    // Clamp the heal to the player's effective max HP. The event HUD
    // (`EventPlayerComponent`) renders max as `getVariablesFromEntity(maxhp)`,
    // which folds in every active buff (equipment, pillar shards, event buffs).
    // Earlier the clamp used the pre-combat-buff `stats.maxhp` only, so a
    // player whose combat-only pillar shard (`Vast Health` +20%) pushed combat
    // max above OOC max would see the heal push HP up to the OOC max but the
    // HUD still read e.g. 181,705 / 193,205. The bar visibly stopped short
    // of full. Issue #7532 reporter hit this exact case. Clamping at the
    // HUD's own max lets the bar reach the top while still preventing
    // `current > max` overflow because the HUD reads the same value.
    if (state.player.player.hp > maxhp) {
      state.player.player.hp = maxhp;
    }

    state.player.player.injured = false;

    state.gameEvent.textHistory.push({
      text: t('You gain <num>{amount}</num> health.', { amount: formatNumber(hpChange) }),
      sfx: 'Heal',
    });
  }
};
