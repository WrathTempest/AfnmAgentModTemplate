import { jadeSerpentInnerDisciple } from '../../../characters/jadeSerpent/jadeSerpentInnerDisciple';
import type { Quest } from '../../../../types/quest';
import { battlePartyDiscipleActor } from '../../../sect/sectEventDiscipleActors';
import { tr } from '../../../../util/translation';
import { treasureSlips } from '../../../items/tokens/treasureSlips';
import { getNumericReward } from '../../../../util/getNumericReward';
import { battleInstructionComplete } from '../../../../battle/progressionFlags';
import { fangxieBattleEnemy, luyinBattleEnemy } from '../../../battles/sectBattleMonsters';
import { boneCanopyName } from '../../../locations/locationNames';

export const lifeFlourishingBreakTheCanopyAmbush: Quest = {
  name: 'The Return Path (Life Flourishing)',
  displayName: 'Break the Bone Canopy Ambush (Life Flourishing)',
  description:
    "Relieve the Jade Serpent force ambushed while clearing Bone Canopy's route to the Breach.",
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
      hint: tr('Lead your squad to {location}.', { location: boneCanopyName }),
      locations: [boneCanopyName],
      event: {
        location: boneCanopyName,
        steps: [
          {
            kind: 'text',
            text: "Blood runs down the jade ribs above Bone Canopy's marked track. Your guide brings you beneath a broken span, where Jade Serpent fighters are guarding their wounded against the trunk. Beyond them, a Fangxie takes the colour of the lattice. A disciple rises on his sword to strike at it and is hurled back between the ribs.",
          },
          {
            kind: 'speech',
            character: jadeSerpentInnerDisciple.name,
            nameOverride: 'Jade Serpent Scout',
            text: '"We followed the missing supply parties here. Their packs were piled beneath its perch." The scout draws you closer to the trunk as something scrapes along the ribs above. "It let us pass beneath the span, then came down behind us. We have been trying to get our wounded back through ever since."',
          },
          {
            kind: 'text',
            text: 'Behind you, the lattice chimes under a Luyin climbing towards the way your guide brought you in. He raises his blade towards it as your disciples turn.',
          },
          {
            kind: 'speech',
            character: battlePartyDiscipleActor,
            text: '"We will guard the bearers while they bring the wounded through, senior."',
          },
          {
            kind: 'battle',
            encounter: 'lifeFlourishing:breakTheCanopyAmbush',
            realm: 'lifeFlourishing',
            realmMode: 'true',
            timeCostDays: 3,
            setup: {
              discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
              arena: 'boneCanopy',
              location: boneCanopyName,
              capacity: 5,
              enemies: [{ unit: fangxieBattleEnemy, position: { x: 18, y: 5 } }],
              waves: [{ delay: 12, units: [{ unit: luyinBattleEnemy, position: { x: 5, y: 5 } }] }],
              rewards: {
                victory: {
                  items: [],
                },
              },
            },
            victory: [
              {
                kind: 'text',
                text: 'The Jade Serpent fighters advance from the trunk to meet your squad. Your disciples take their places around the wounded while the guide leads the bearers through the broken span. At the outer track, fresh sentries climb onto the lattice above the route to the Breach.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'You retreat beneath the intact ribs. The guide calls across to his remaining fighters, who draw together around the wounded. A stretcher catches against the broken span as they try to bring it through, and two cultivators turn back to lift it clear.',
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
