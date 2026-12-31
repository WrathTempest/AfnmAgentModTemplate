import { RootState } from '../../..';
import { AddGuildApprovalStep } from '../../../../types';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { applyManifestationRewardBonus } from '../../../../util/manifestationBonuses';

export const handleAddGuildApproval = (
  state: RootState,
  nextEvent: AddGuildApprovalStep,
  flags: Record<string, number>,
) => {
  state.guild = { ...state.guild };

  // Issue #8932: each mission's `addGuildApproval` step carries a `maxRank`
  // that caps the approval it grants toward promotion. Once the player has
  // promoted past the mission's rank, the event step is suppressed at
  // completion time (other reward event steps still drop). NPC dialogue
  // paths like the Star Observers Token Redeem do not set maxRank, so they
  // keep granting approval as before.
  if (nextEvent.maxRank !== undefined) {
    const currentRank = state.guild.guildRanks?.[nextEvent.guild] ?? 0;
    if (currentRank > nextEvent.maxRank) {
      return;
    }
  }

  const raw = evalExpWithCatch(nextEvent.amount, flags, 1);
  const { total, bonus, name } = applyManifestationRewardBonus(state, raw);
  const addAmount = raw > 0 ? total : raw;

  state.guild.guildApproval = { ...(state.guild.guildApproval ?? {}) };
  const currentApproval = state.guild.guildApproval[nextEvent.guild] ?? 0;
  state.guild.guildApproval[nextEvent.guild] = currentApproval + addAmount;

  const suffix =
    bonus > 0
      ? t(' (+<num>{bonus}</num> from {name})', { bonus, name })
      : '';
  state.gameEvent.textHistory.push({
    text:
      t('+{addAmount} {nextEvent_guild} approval', {
        addAmount: `<num>${addAmount}</num>`,
        nextEvent_guild: nextEvent.guild,
      }) + suffix,
    sfx: 'Reputation',
  });
};
