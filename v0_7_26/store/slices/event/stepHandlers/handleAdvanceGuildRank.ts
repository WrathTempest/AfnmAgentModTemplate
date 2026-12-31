import { RootState } from '../../..';
import { guildMap } from '../../../../data/guilds/guilds';
import { AdvanceGuildRankStep } from '../../../../types';
import { t } from '../../../../util/translation';

export const handleAdvanceGuildRank = (state: RootState, nextEvent: AdvanceGuildRankStep) => {
  state.guild = { ...state.guild };

  state.guild.guildRanks = { ...(state.guild.guildRanks ?? {}) };

  const currentRank = state.guild.guildRanks[nextEvent.guild] ?? 0;
  state.guild.guildRanks[nextEvent.guild] = currentRank + 1;
  state.guild.guildApproval = { ...(state.guild.guildApproval ?? {}) };
  state.guild.guildApproval[nextEvent.guild] = 0;

  const guild = guildMap[nextEvent.guild];
  const newRank = guild.ranks[currentRank + 1];

  state.gameEvent.textHistory.push({
    text: t('Promoted to <gold>{rank}</gold> of the <loc>{guild}</loc>.', {
      rank: t(newRank),
      guild: t(nextEvent.guild),
    }),
    sfx: 'Text',
  });

  state.gameEvent.analyticsToReport = [
    ...(state.gameEvent.analyticsToReport ?? []),
    {
      kind: 'analytics',
      type: 'progression',
      eventName: `${nextEvent.guild}: ${newRank}`,
    },
  ];
};
