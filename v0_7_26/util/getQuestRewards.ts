import { treasureSlips } from '../data/items/tokens/treasureSlips';
import { slipMissionEntries } from '../data/quests/sectLocations/slipMissions';
import type { Quest, QuestReward } from '../types/quest';
import { realms } from '../types/realm';

const treasureSlipNames = new Set(Object.values(treasureSlips).map((slip) => slip.name));

export const getQuestRewards = (quest: Quest, flags: Record<string, number>): QuestReward[] => {
  const playerRealm = realms[Math.max(flags.realm, flags.contentRealmOverride ?? -1)];
  if (!playerRealm || !quest.steps.some((step) => step.kind === 'guidance')) return quest.rewards;

  const slipRealm = [...realms.slice(1, Math.max(realms.indexOf(playerRealm), 1) + 1)]
    .reverse()
    .find((realm) => slipMissionEntries.some((mission) => mission.realm === realm));
  if (!slipRealm) return quest.rewards;

  return quest.rewards.map((reward) =>
    reward.kind === 'item' && treasureSlipNames.has(reward.item.name)
      ? { ...reward, item: { ...reward.item, name: treasureSlips[slipRealm].name } }
      : reward,
  );
};
