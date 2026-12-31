import { questMap } from '../data/quests/quests';
import { QuestProgressState } from '../types';
import type { Translatable } from '../types/translatable';

/**
 * Get the display name for a quest. Returns the translatable displayName if available,
 * otherwise falls back to the internal name.
 */
export const getQuestDisplayName = (questOrName: QuestProgressState | string): Translatable => {
  const name = typeof questOrName === 'string' ? questOrName : questOrName.name;
  const quest = questMap[name];
  return quest?.displayName ?? name;
};
