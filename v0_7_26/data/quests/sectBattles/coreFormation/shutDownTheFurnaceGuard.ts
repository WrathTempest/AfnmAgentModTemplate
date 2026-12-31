import { balanceBattleEnemy } from '../../../../battle/enemyBalance';
import { genericMaleCultivator } from '../../../characters/genericMaleCultivator1';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { azuriteAutomatonBattleEnemy } from '../../../battles/sectBattleMonsters';
import { mechanizedRuinsName } from '../../../locations/locationNames';

const furnaceGuard = balanceBattleEnemy(azuriteAutomatonBattleEnemy, {
  difficulty: 'veryhard+',
  profile: 'striker',
});

export const coreFormationShutDownTheFurnaceGuard: Quest = {
  name: 'The Breeding Ground (Core Formation)',
  displayName: 'Shut Down the Furnace Guard (Core Formation)',
  description:
    "Break through the Mechanized Ruin's furnace guards to free the camp's force trapped in the lower chambers.",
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
        location: mechanizedRuinsName,
      }),
      locations: [mechanizedRuinsName],
      event: {
        location: mechanizedRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'The floor trembles beneath you with each cycle of the Mechanized Ruin\'s furnace. In the service passage, cultivators brace their hands against channels glowing through the wall. Steam shrieks from a joint above their heads. A shout rises from the stair beyond them, then the furnace roars and drowns it out.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Containment Keeper',
            text: '"Our people are still in the lower chambers. We are diverting the discharge out of their passage, but each cycle brings more." The keeper pulls one hand from the channel long enough to show you the long-handled key at his belt. "Their stair comes up beside the furnace guards. They have tried it twice. Get me across that floor to the cutoff, and I can bring them out."',
          },
          {
            kind: 'battle',
            encounter: 'coreFormation:shutDownTheFurnaceGuard',
            realm: 'coreFormation',
            realmMode: 'fixed',
            timeCostDays: 2,
            setup: {
              arena: 'furnaceHall',
              location: mechanizedRuinsName,
              capacity: 5,
              enemies: [
                { unit: furnaceGuard, position: { x: 17, y: 2 } },
                { unit: furnaceGuard, position: { x: 19, y: 5 } },
                { unit: furnaceGuard, position: { x: 17, y: 8 } },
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
                text: 'The keeper crosses behind your squad and drives a long-handled key into the cutoff. The furnace roar drops as he forces it shut. Along the service passage, cultivators peel their burned hands from the channels. Fighters from the lower chambers climb past them, leading their wounded up the stairs.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat into the service passage as another pulse shakes dust from the ceiling.',
              },
              {
                kind: 'speech',
                character: genericMaleCultivator.name,
                pose: 'shouting',
                nameOverride: 'Containment Keeper',
                text: 'The keeper stays against the glowing channel. "Hold the lower branch! Keep it out of their chamber!"',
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
