import { EnemyEntity } from '../types/entity';
import { EventStep } from '../types/event';
import { Item } from '../types/item';
import { Quest } from '../types/quest';
import { ReputationTier } from '../types/stat';
import { Translatable } from '../types/translatable';
export declare const createCullingMission: (
  monster: EnemyEntity,
  location: string,
  description: string,
  favour: number,
) => Quest;
export declare const createCollectionMission: (
  item: Item,
  location: string,
  description: string,
  favour: number,
) => Quest;
export declare const createDeliveryMission: (
  items: Item[],
  count: number,
  location: string,
  description: string,
  preDeliverySteps: EventStep[],
  postDeliverySteps: EventStep[],
  favour: number,
) => Quest;
export interface CharacterRequestEncounter {
  condition: string;
  introSteps: EventStep[];
  character: string;
  preRewardSteps: EventStep[];
  postRewardSteps: EventStep[];
  failureSteps: EventStep[];
}
export declare const createHuntQuest: (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
  characterEncounter?: CharacterRequestEncounter,
) => Quest;
export declare const createPackQuest: (
  monster: EnemyEntity,
  location: string,
  description: string,
  encounter: string,
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
) => Quest;
export declare const createDeliveryQuest: (
  location: string,
  description: string,
  predelivery: EventStep[],
  item: Item,
  amount: number,
  postdelivery: EventStep[],
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
) => Quest;
export declare const createFetchQuest: (
  title: string,
  description: string,
  srcLocation: string,
  srcHint: Translatable,
  srcSteps: EventStep[],
  dstLocation: string,
  dstHint: Translatable,
  dstSteps: EventStep[],
  spiritStones: number,
  reputation: number,
  reputationName: string,
  maxReputation: ReputationTier,
) => Quest;
