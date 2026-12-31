import { buildingTypeToName } from '../../../types/location';
import type { Quest } from '../../../types/quest';
import { Realm, realmToTier } from '../../../types/realm';
import { getNumericReward } from '../../../util/getNumericReward';
import { createCollectionMission } from '../../../util/missionHallHelpers';
import { tr } from '../../../util/translation';
import { curatorName } from '../../characters/characterNames';
import { flare } from '../../items/flares/flares';
import { shadowMote } from '../../items/material/shadowMote';
import { discipleSeal } from '../../items/treasure/discipleSeal';
import { milkNephrite, mortalJade } from '../../items/treasure/mine';
import { nineMountainSectName, thirdMountainName } from '../../locations/locationNames';

export const sealCollection = createCollectionMission(
  discipleSeal,
  buildingTypeToName.mine,
  'Many disciples have been lost in the depths of the Yinying Mine, leaving the sect uncertain of their fates. The return of their seals will allow them to update the records on those still worth rescuing.',
  getNumericReward(1200, 'meridianOpening', 'Late'),
);

export const jadeCollection = createCollectionMission(
  mortalJade,
  buildingTypeToName.mine,
  'Jewellery and ornaments crafted from Mortal Jade is a steady source of income for the Sect, so they always need new supply.',
  getNumericReward(600, 'meridianOpening', 'Early'),
);

export const nephriteCollection = createCollectionMission(
  milkNephrite,
  buildingTypeToName.mine,
  'Though there is no proof of its virility enhancing effects, selling Milk Nephrite is a good source of income for the Sect.',
  getNumericReward(700, 'meridianOpening', 'Middle'),
);

export const shadowMoteCollection = createCollectionMission(
  shadowMote,
  buildingTypeToName.mine,
  'These strange motes of corrupting qi are a constant source of wonder for collectors and researchers alike, and the export of them is a good source of income for the Sect.',
  getNumericReward(700, 'coreFormation', 'Early'),
);

export const spiritMineMissionsII = [sealCollection, jadeCollection, nephriteCollection];
export const spiritMineMissionsIV = [shadowMoteCollection];

const favourPerFlare = 50;
const bulkMultiplier = 3;

const createFlareDelivery = (realm: Realm, amount: number): Quest => {
  const bulkAmount = amount * bulkMultiplier;
  const item = { name: flare.name };
  const items = tr('{count} {item}', { count: amount, item: flare.name });
  return {
    name: `Delivery: ${flare.name} ${realmToTier[realm]}`,
    displayName: tr('Delivery: {item_name} {tier}', {
      item_name: flare.name,
      tier: realmToTier[realm],
    }),
    description: tr(
      "With disciples regularly venturing into the depths of the Yinying Mine, the sect is in constant need of Yinying Flares. Disciples with flares to spare are encouraged to contribute them to the sect's stores.",
    ),
    category: 'missionHall',
    steps: [
      {
        kind: 'collect',
        item: flare.name,
        amount,
        hint: tr('Collect {items} ({held} held).', { items }),
        craftableHint: tr('Craft or collect {items} ({held} held).', { items }),
      },
      {
        kind: 'event',
        locations: [nineMountainSectName, thirdMountainName],
        hint: tr('Take the Yinying Flares to the sect vault and speak with the {curator}.', {
          curator: tr(curatorName, {}, 'character'),
        }),
        event: {
          location: nineMountainSectName,
          steps: [
            {
              kind: 'speech',
              character: curatorName,
              pose: 'smiling',
              text: `"Ah, you're the disciple who took the Yinying Flare mission, I take it? Good, good. You'd be surprised how quickly we go through them. Well, how many have you brought?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: tr('Contribute {amount} Yinying Flares.', { amount }),
                  condition: { kind: 'item', item, amount },
                  children: [
                    { kind: 'removeItem', item, amount: String(amount) },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'smiling',
                      text: `"Excellent. I'll have these added to our stores. The sect thanks you for your contribution."`,
                    },
                  ],
                },
                {
                  text: tr('Contribute {amount} Yinying Flares.', { amount: bulkAmount }),
                  condition: { kind: 'item', item, amount: bulkAmount },
                  children: [
                    { kind: 'removeItem', item, amount: String(bulkAmount) },
                    { kind: 'questRewardMultiplier', multiplier: bulkMultiplier },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'startled',
                      text: `"Oh? This many?" The curator raises an eyebrow, glancing down at his ledger. "At this rate, I might actually get ahead of the requests for once."`,
                    },
                  ],
                },
                {
                  text: tr('"Not yet."'),
                  children: [{ kind: 'exit', preventQuestStepCompletion: true }],
                },
              ],
            },
            {
              kind: 'speech',
              character: curatorName,
              text: `"Go back to the Mission Hall and claim your reward, you've earned it."`,
            },
          ],
        },
      },
      {
        kind: 'missionHall',
        locations: [nineMountainSectName, thirdMountainName],
        hint: tr('Return to the Mission Hall to claim your reward.'),
      },
    ],
    rewards: [{ kind: 'favour', amount: amount * favourPerFlare }],
  };
};

const flareDeliveries: { realm: Realm; amount: number }[] = [
  { realm: 'meridianOpening', amount: 20 },
  { realm: 'qiCondensation', amount: 40 },
  { realm: 'coreFormation', amount: 60 },
  { realm: 'pillarCreation', amount: 100 },
];

export const flareDeliveryMissions = flareDeliveries.map(({ realm, amount }) => ({
  realm,
  quest: createFlareDelivery(realm, amount),
}));

export const spiritMineMissions = [
  ...spiritMineMissionsII,
  ...spiritMineMissionsIV,
  ...flareDeliveryMissions.map(({ quest }) => quest),
];
