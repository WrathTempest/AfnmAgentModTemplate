import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { battlePartyDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import {
  lingfengBattleEnemy,
  shamenBattleEnemy,
  shasheBattleEnemy,
  stoneBeeBattleEnemy,
} from '../../../battles/sectBattleMonsters';
import { researchCampName } from '../../../locations/locationNames';

const besiegingShamen = balanceBattleEnemy(shamenBattleEnemy, {
  difficulty: 'hard',
  profile: 'durable',
});
const besiegingShashe = balanceBattleEnemy(shasheBattleEnemy, {
  difficulty: 'mediumhard',
  profile: 'durable',
});
const approachingLingfeng = balanceBattleEnemy(lingfengBattleEnemy, {
  difficulty: 'hard',
  profile: 'striker',
});
const perimeterBee = balanceBattleEnemy(stoneBeeBattleEnemy, {
  difficulty: 'medium',
  profile: 'striker',
});

export const coreFormationBreakTheResearchCampSiege: Quest = {
  name: 'Beast Suppression (Core Formation)',
  displayName: 'Break the Research Camp Siege (Core Formation)',
  description:
    'Break the siege of the Research Camp before its exhausted cultivators lose the formation sheltering everyone inside.',
  category: 'vaultMission',
  missionOffer: {
    realm: 'coreFormation',
    rarity: 'empowered',
    missionType: 'slipBattle',
    condition: battleInstructionComplete + ' && sectRank >= 1',
  },
  steps: [
    {
      kind: 'event',
      hint: tr('Lead your squad to {location}.', {
        location: researchCampName,
      }),
      locations: [researchCampName],
      event: {
        location: researchCampName,
        steps: [
          {
            kind: 'text',
            text: 'You enter the Research Camp through a breach in its outer wall. The tents stand empty. Researchers, porters and caravan crews are packed around the oasis, inside a ring of formation posts. Cultivators brace both hands against the channels as blows from outside make the screen flare.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Camp Guard',
            text: '"The outer watch fell last night. We got their survivors here before the beasts closed around us. Everyone who can still channel is holding this formation. If we leave the posts to fight, they will be in among the camp."',
          },
          {
            kind: 'speech',
            character: battlePartyDiscipleActor,
            pose: 'shouting',
            text: '"They are breaking through at both ends of the wall, senior. We have to hit both groups together. Leave one side open and they will reach the posts while we fight on the other."',
          },
          {
            kind: 'battle',
            encounter: 'coreFormation:breakTheResearchCampSiege',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 1,
            setup: {
              arena: 'excavationCamp',
              location: researchCampName,
              capacity: 7,
              enemies: [
                { unit: besiegingShamen, position: { x: 15, y: 3 } },
                { unit: besiegingShamen, position: { x: 15, y: 7 } },
                { unit: besiegingShashe, position: { x: 19, y: 5 } },
                { unit: perimeterBee, position: { x: 23, y: 2 } },
                { unit: perimeterBee, position: { x: 23, y: 8 } },
              ],
              waves: [
                {
                  delay: 16,
                  units: [
                    { unit: approachingLingfeng, position: { x: 24, y: 3 } },
                    { unit: approachingLingfeng, position: { x: 24, y: 7 } },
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
                text: 'The camp guards follow your squad out through the breach and reclaim the outer wall. The keepers stay at their posts until the ground beyond it is clear. When the inner screen finally comes down, people begin carrying the injured out from beside the pool.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Your squad falls back inside the remaining formation. The keepers close the gap behind you, drawing the screen closer to the posts around the pool.',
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
      item: { name: treasureSlips.coreFormation.name },
      amount: 1,
    },
    { kind: 'favour', amount: getNumericReward(1200, 'coreFormation', 'Late') },
  ],
};
