import { Quest } from '../../../types/quest';
import { Realm, realmToTier } from '../../../types/realm';
import { getNumericReward } from '../../../util/getNumericReward';
import { curatorName } from '../../characters/characterNames';
import { nineMountainSectName, thirdMountainName } from '../../locations/locationNames';
import { tr } from '../../../util/translation';

/**
 * Spirit stone contribution missions.
 *
 * Replaces the curator's "buy sect favour" exchange with mission-based requests so the
 * option is visible in the mission hall and amounts scale with realm. The exchange rate
 * is 10 spirit stones per 3 favour (compared to the old 10:1), so the disciple receives
 * 3x the favour for the same stones.
 *
 * Per realm, three tiers are offered (small, substantial, major) so the disciple can
 * exchange at a level that matches their current wealth.
 */
const createContributionMission = (realm: Realm): Quest => {
  const cost = getNumericReward(9000, realm, 'Late');
  const bonusCost = cost * 9;
  const reward = getNumericReward(3000, realm, 'Late');

  return {
    name: `Vault Contribution ${realmToTier[realm]}`,
    description: tr(
      'The sect vault is in need of additional spirit stones to power its formations and to fund its activities.',
    ),
    category: 'missionHall',
    steps: [
      {
        kind: 'condition',
        hint: tr('Collect {cost} spirit stones for the sect vault.', { cost }),
        completionCondition: `money >= ${cost}`,
      },
      {
        kind: 'event',
        locations: [nineMountainSectName, thirdMountainName],
        hint: tr('Take the spirit stones to the sect vault and speak with the {curator}.', {
          curator: tr(curatorName, {}, 'character'),
        }),
        event: {
          location: nineMountainSectName,
          steps: [
            {
              kind: 'speech',
              character: curatorName,
              text: `"You've come to make a contribution? Set down what you can spare and I'll record it."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: tr('Contribute {cost} spirit stones.', { cost }),
                  condition: {
                    kind: 'money',
                    amount: cost,
                  },
                  children: [
                    {
                      kind: 'money',
                      amount: `-${cost}`,
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'smiling',
                      text: `"Recorded in the ledger. The sect thanks you for your contribution."`,
                    },
                  ],
                },
                {
                  text: tr('Contribute {cost} spirit stones.', {
                    cost: bonusCost,
                  }),
                  condition: {
                    kind: 'money',
                    amount: bonusCost,
                  },
                  children: [
                    {
                      kind: 'money',
                      amount: `-${bonusCost}`,
                    },
                    {
                      kind: 'questRewardMultiplier',
                      multiplier: 3,
                    },
                    {
                      kind: 'speech',
                      character: curatorName,
                      pose: 'offering',
                      text: `"A sum like that earns more than the usual favour. I'll note the full amount in the ledger."`,
                    },
                  ],
                },
                {
                  text: tr('"Not yet."'),
                  children: [
                    {
                      kind: 'exit',
                      preventQuestStepCompletion: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
      {
        kind: 'missionHall',
        locations: [nineMountainSectName, thirdMountainName],
        hint: tr('Claim your favour in {location} or {alternateLocation}.', {
          location: nineMountainSectName,
          alternateLocation: thirdMountainName,
        }),
      },
    ],
    rewards: [
      {
        kind: 'favour',
        amount: reward,
      },
    ],
  };
};

const realms: Realm[] = [
  'bodyForging',
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
];

export interface SectFavourExchangeMission {
  quest: Quest;
  realm: Realm;
}

export const sectFavourExchangeMissions: SectFavourExchangeMission[] = realms.map((realm) => ({
  quest: createContributionMission(realm),
  realm,
}));
