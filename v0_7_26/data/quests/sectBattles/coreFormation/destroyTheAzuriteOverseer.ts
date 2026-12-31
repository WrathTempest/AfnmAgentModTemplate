import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { azuriteOverseerFurnace } from '../../../battleArts/monster/automaton/azuriteOverseerFurnace';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { azuriteAutomatonBattleEnemy } from '../../../battles/sectBattleMonsters';
import { clockworkForgeRuinsName } from '../../../locations/locationNames';
import {
  sectMonsterLeaderUtilities,
  sectMonsterLeaderFinishers,
} from '../../../battleArts/monster/sectMonsterLoadouts';

import type { BattleUnitDefinition } from '../../../../types/battle';

const baseMonster = azuriteAutomatonBattleEnemy;
const leader: BattleUnitDefinition = {
  ...balanceBattleEnemy(baseMonster, {
    difficulty: 'veryhard++++',
    profile: 'balanced',
  }),
  name: baseMonster.name + ':leader',
  displayName: baseMonster.displayName ?? baseMonster.name,
  arts: {
    ...baseMonster.arts,
    special: azuriteOverseerFurnace,
    utility: sectMonsterLeaderUtilities.automaton,
    finisher: sectMonsterLeaderFinishers.automaton,
  },
  scale: (baseMonster.scale ?? 1) * 1.7,
  collisionScale: (baseMonster.scale ?? 1) * 1.15,
};

const overseerGuard = balanceBattleEnemy(azuriteAutomatonBattleEnemy, {
  difficulty: 'veryhard++++',
  profile: 'striker',
});

export const coreFormationDestroyTheAzuriteOverseer: Quest = {
  name: 'The Largest Set of Tracks (Core Formation)',
  displayName: 'Destroy the Azurite Overseer (Core Formation)',
  description:
    "Destroy the construct force breaking out of the Clockwork Forge Ruin before it cuts off the Research Camp's outer expeditions.",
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
        location: clockworkForgeRuinsName,
      }),
      locations: [clockworkForgeRuinsName],
      event: {
        location: clockworkForgeRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'Furnace heat catches you on the road outside the Clockwork Forge Ruin. The defenders are falling back from a barricade whose iron braces glow red. Beyond it, through the haze, cultivators wave a banner from the far stretch of road. A larger construct turns away from the barricade towards them, its guards moving with it.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Expedition Guard',
            text: '"I sent that party out this morning. They came back with wounded just as the forge opened." The guard raises his arm towards the banner across the road. "They can see us. They keep trying to come through. We have been drawing the constructs back here, but each time we close on the large one, it drives us off with that furnace blast. We need your squad before they try the road again."',
          },
          {
            kind: 'battle',
            encounter: 'coreFormation:destroyTheAzuriteOverseer',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'furnaceHall',
              location: clockworkForgeRuinsName,
              capacity: 6,
              enemies: [
                { unit: leader, position: { x: 22, y: 5 } },
                { unit: overseerGuard, position: { x: 16, y: 3 } },
                { unit: overseerGuard, position: { x: 16, y: 7 } },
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
                text: 'The defenders advance beside your squad as the last frame crashes onto the road. Beyond the fallen barricade, a guard raises his banner to the party waiting farther up the track. They begin coming through while you hold the forge entrance, their wounded carried between the surviving fighters.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You withdraw with the defenders to the next barricade. The captain sends a runner up the road to turn the returning parties back towards cover. Between them and the camp, heat shimmers above the abandoned position.',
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
