import { tianglongElder } from '../../../characters/tianglong/tianglongElder';
import type { Quest } from '../../../../types/quest';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { baijinBattleEnemy } from '../../../battles/sectBattleMonsters';
import { lumenHollowName } from '../../../locations/locationNames';

export const lifeFlourishingRetakeTheWatchSanctuary: Quest = {
  name: 'Infestation Sweep (Life Flourishing)',
  displayName: 'Open the Lumen Shelter (Life Flourishing)',
  description:
    "Break the Baijin's siege of Lumen Hollow while Elder Lu holds shelter over the Tianglong community.",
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
      hint: tr('Lead your squad to {location}.', { location: lumenHollowName }),
      locations: [lumenHollowName],
      event: {
        location: lumenHollowName,
        steps: [
          {
            kind: 'text',
            text: "The hall beside Lumen Hollow's courtyard is packed with Tianglong residents. Elder Lu meets you at its door, her jade-veined hands pressed against the formation channels. Behind her, residents are clearing a space between the pillars for the wounded. A Baijin drops towards the courtyard, forcing the cultivators at the outer steps back beneath her screen.",
          },
          {
            kind: 'speech',
            character: tianglongElder.name,
            text: '"It followed our returning party into the hollow. We fought it across the outer halls, but it dives past us whenever it sees someone wounded. Everyone is in here now. I must hold this shelter while you fight, or it will come straight through to them."',
          },
          {
            kind: 'text',
            text: 'One of the Tianglong defenders steps out beside your squad, blood soaking the cloth around his forearm. The Baijin folds its wings above him, and Elder Lu draws the screen farther over the steps as he falls back.',
          },
          {
            kind: 'battle',
            encounter: 'lifeFlourishing:retakeTheWatchSanctuary',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 2,
            setup: {
              discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
              arena: 'jadeResonance',
              location: lumenHollowName,
              capacity: 4,
              enemies: [{ unit: baijinBattleEnemy, position: { x: 23, y: 7 } }],

              rewards: { victory: { items: [] } },
            },
            victory: [
              {
                kind: 'text',
                text: 'Your disciples spread across the courtyard as the Tianglong emerge from the hall. They carry their wounded to the adjoining rooms, then go back for those still lying between the pillars. Elder Lu eases her hands from the channels and follows the last bearers down the steps beside you.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'Elder Lu holds the screen over your retreat into the hall. Tianglong defenders pull your wounded past her and brace themselves across the doorway. Behind them, the residents move their bedding farther between the pillars to make room.',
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
