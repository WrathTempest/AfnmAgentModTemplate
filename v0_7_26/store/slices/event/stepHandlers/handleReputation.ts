import { RootState } from '../../..';
import { ChangeReputationStep } from '../../../../types/event';
import { reputationTierToReputation, reputationTierToNameOnly } from '../../../../types/stat';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { applyManifestationRewardBonus } from '../../../../util/manifestationBonuses';

export const handleReputation = (
  state: RootState,
  nextEvent: ChangeReputationStep,
  flags: Record<string, number>,
) => {
  const raw = evalExpWithCatch(nextEvent.amount, flags, 1);
  const { total, bonus, name: manifestationName } = applyManifestationRewardBonus(state, raw);
  let reputationChange = raw > 0 ? total : raw;

  state.player.player = { ...state.player.player };
  state.player.player.reputation = { ...(state.player.player.reputation ?? {}) };

  const currentReputation = state.player.player.reputation[nextEvent.name] ?? 0;
  if (reputationChange < 0) {
    let repMessage = '';
    if (currentReputation + reputationChange < 0) {
      reputationChange = 0;
      repMessage = t(' (at minimum)');
    }

    state.gameEvent.textHistory.push({
      text: t('You lose <num>{reputationChange}</num> {name} reputation{repMessage}.', {
        reputationChange,
        name: nextEvent.name,
        repMessage,
      }),
      sfx: 'Reputation',
      reputation: { name: nextEvent.name, amount: reputationChange },
    });
  } else {
    const repMax = reputationTierToReputation[nextEvent.max ?? 'exalted'];
    if (currentReputation + reputationChange > repMax) {
      reputationChange = Math.max(0, repMax - currentReputation);
    }

    // The cap may eat all or part of the bonus, so re-derive the applied bonus
    // against the actual change rather than the pre-cap multiplier output.
    const appliedBonus = bonus > 0 ? Math.max(0, reputationChange - raw) : 0;
    const suffix =
      appliedBonus > 0
        ? t(' (+<num>{bonus}</num> from {name})', {
            bonus: appliedBonus,
            name: manifestationName,
          })
        : '';

    if (nextEvent.max) {
      state.gameEvent.textHistory.push({
        text:
          t('You gain <num>{reputationChange}</num> {name} reputation (maximum of {maxTier}).', {
            reputationChange,
            name: nextEvent.name,
            maxTier: t(reputationTierToNameOnly[nextEvent.max], {}, 'reputationTier'),
          }) + suffix,
        sfx: 'Reputation',
        reputation: { name: nextEvent.name, amount: reputationChange },
      });
    } else {
      state.gameEvent.textHistory.push({
        text:
          t('You gain <num>{reputationChange}</num> {name} reputation.', {
            reputationChange,
            name: nextEvent.name,
          }) + suffix,
        sfx: 'Reputation',
        reputation: { name: nextEvent.name, amount: reputationChange },
      });
    }
  }

  state.player.player.reputation[nextEvent.name] = currentReputation + reputationChange;

  state.month.reputations = { ...(state.month.reputations ?? {}) };
  state.month.reputations[nextEvent.name] =
    (state.month.reputations[nextEvent.name] ?? 0) + reputationChange;
};
