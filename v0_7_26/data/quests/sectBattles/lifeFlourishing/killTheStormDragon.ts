import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { fengHaoStormfront } from '../../../battleArts/monster/fengHao/fengHaoStormfront';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { battlePartyDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { fengHaoBattleEnemy } from '../../../battles/sectBattleMonsters';
import { upperYanshiYunIslandName } from '../../../locations/locationNames';
import {
  sectMonsterLeaderUtilities,
  sectMonsterLeaderFinishers,
} from '../../../battleArts/monster/sectMonsterLoadouts';

import type { BattleUnitDefinition } from '../../../../types/battle';

const baseMonster = fengHaoBattleEnemy;
const leader: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseMonster, {
    difficulty: 'hard',
    profile: 'durable',
  }),
  name: baseMonster.name + ':leader',
  displayName: baseMonster.displayName ?? baseMonster.name,
  arts: {
    ...baseMonster.arts,
    special: fengHaoStormfront,
    utility: sectMonsterLeaderUtilities.fengHao,
    finisher: sectMonsterLeaderFinishers.fengHao,
  },
  scale: (baseMonster.scale ?? 1) * 1.7,
  collisionScale: (baseMonster.scale ?? 1) * 1.15,
};

// The lower-realm brood threatens separate approaches while the adult holds the hall.
const youngFengHao: BattleUnitDefinition = balanceBattleEnemy(
  {
    ...baseMonster,
    name: baseMonster.name + ':young',
    displayName: 'Young Feng Hao',
    realm: 'pillarCreation',
    scale: (baseMonster.scale ?? 1) * 0.7,
  },
  { difficulty: 'medium', profile: 'balanced' },
);

export const lifeFlourishingKillTheStormDragon: Quest = {
  name: 'The Largest Set of Tracks (Life Flourishing)',
  displayName: 'Ground the Storm Dragon (Life Flourishing)',
  description:
    'Destroy the Feng Hao brood that has driven the culling parties off Yanshi Yun Island.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'lifeFlourishing',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 2',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', { location: upperYanshiYunIslandName }),
      locations: [upperYanshiYunIslandName],
      event: {
        location: upperYanshiYunIslandName,
        steps: [
          {
            kind: 'text',
            text: 'You reach the upper ruins beneath a bank of cloud that covers both islands. Cultivators stand at iron posts around a ruined perching hall, feeding qi into a screen above its walls. Lightning spreads across it from the Feng Hao on the roof. At the nearest post, a man keeps one palm against its glyph as he beckons you forward.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Culling Captain',
            text: '"It took both culling parties to force the brood back up here. The adult has reached Life Flourishing. Every time we close on it, the young hit us from the other halls. We have abandoned the lower island. Kill them here, before we have to release the formation."',
          },
          {
            kind: 'text',
            text: 'The captain opens a gap in the screen for you. Beyond it, smaller dragons lift from the broken perches and circle behind the outer walls. Your disciples spread between the fallen pillars as the adult lowers its head towards the entrance.',
          },
          {
            kind: 'speech',
            character: battlePartyDiscipleActor,
            text: '"We can take the young, senior. Keep the adult\'s breath away from us."',
          },
          {
            kind: 'battle',
            encounter: 'lifeFlourishing:killTheStormDragon',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
              arena: 'floatingRuins',
              location: upperYanshiYunIslandName,
              capacity: 6,
              enemies: [
                { unit: leader, position: { x: 21, y: 5 } },
                { unit: youngFengHao, position: { x: 15, y: 2 } },
                { unit: youngFengHao, position: { x: 15, y: 8 } },
              ],
              waves: [
                {
                  delay: 8,
                  units: [
                    { unit: youngFengHao, position: { x: 4, y: 1 } },
                    { unit: youngFengHao, position: { x: 4, y: 9 } },
                  ],
                },
                {
                  delay: 16,
                  units: [
                    { unit: youngFengHao, position: { x: 4, y: 1 } },
                    { unit: youngFengHao, position: { x: 4, y: 9 } },
                  ],
                },
                {
                  delay: 24,
                  units: [
                    { unit: youngFengHao, position: { x: 4, y: 1 } },
                    { unit: youngFengHao, position: { x: 4, y: 9 } },
                  ],
                },
              ],

              rewards: {
                victory: {
                  items: [],
                },
              },
            },
            victory: [
              {
                kind: 'text',
                text: 'You check the outer halls with your disciples before signalling the captain. The screen fades above the dead brood, and the cultivators at the posts lift their hands from the glyphs. You bring the containment party out through the ruined hall.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You pull your disciples back through the gap as the captain closes the screen behind you. Cracks spread down his post, and he calls the other keepers towards the lower approach. They retreat with you as the formation breaks over the hall.',
              },
              { kind: 'exit', preventQuestStepCompletion: true },
            ],
          },
        ],
      },
    },
    { kind: 'missionHall', hint: 'Submit your report at the Mission Hall.' },
  ],
  rewards: [
    {
      kind: 'item',
      item: { name: treasureSlips.lifeFlourishing.name },
      amount: 1,
    },
    {
      kind: 'favour',
      amount: getNumericReward(1200, 'lifeFlourishing', 'Late'),
    },
  ],
};
