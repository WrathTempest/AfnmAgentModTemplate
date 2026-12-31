import { zhiwuExpeditionArrival } from '../events/zhiwuExpedition';
import { CharacterRelationshipDefinition, FollowCharacterDefinition } from '../../types/character';
import { zhiwuName } from './characterNames';
import { zhiwuCombatFollowBuff, zhiwuCraftingFollowBuff } from './zhiwuFollowBuffs';

export const zhiwuFollow: FollowCharacterDefinition = {
  duration: 'permanent',
  cooldown: 0,
  supportsJoiningParty: true,
  expeditionRole: { role: 'qiflow', rarity: 'incandescent' },
  expeditionEvents: { arrival: [zhiwuExpeditionArrival] },
  formParty: [
    {
      kind: 'speech',
      character: zhiwuName,
      pose: 'smiling',
      text: `"FRIEND-RIVAL. ZHIWU IS COMING. SHOW ME WHERE WE GO."`,
    },
  ],
  dissolveParty: [
    {
      kind: 'speech',
      character: zhiwuName,
      text: `"ZHIWU WILL PRACTISE IN THE SPIRIT FIELDS. COME WHEN YOU ARE READY."`,
    },
  ],
  buff: zhiwuCombatFollowBuff,
  craftingBuff: zhiwuCraftingFollowBuff,
};

export const zhiwuRelationships: CharacterRelationshipDefinition[] = [
  {
    name: 'Sparring Rival',
    relationshipCategory: 'Friendly',
    requiredApproval: 0,
    tooltip: "Complete Zhiwu's preparation quest introduction to unlock companionship.",
  },
  {
    name: 'Friend-Rival',
    relationshipCategory: 'Friendly',
    requiredApproval: 0,
    tooltip:
      'Can accompany you in combat, assist crafting, and join expeditions as a Qi Manipulator.',
    followCharacter: zhiwuFollow,
  },
];
