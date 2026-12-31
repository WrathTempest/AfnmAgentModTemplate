import { EventStep } from '../../types/event';
import { Realm, realms } from '../../types/realm';
import { announcer } from '../characters/announcer';
import { tournamentWinsAtRealmFlag } from '../quests/questFlags';

/**
 * Returns event steps that track tournament wins above the player's realm
 * and unlock higher-realm content access after enough victories.
 *
 * Winning at a higher realm cascades and counts as a win for all lower realms too.
 */
export const tournamentRealmQualificationSteps = (targetRealm: Realm): EventStep[] => {
  const realmIndex = realms.indexOf(targetRealm);

  const flagIncrementSteps: EventStep[] = [];
  for (let i = 0; i <= realmIndex; i++) {
    const flag = tournamentWinsAtRealmFlag(i);
    flagIncrementSteps.push({
      kind: 'flag',
      flag,
      value: `${flag} + 1`,
      global: true,
    });
  }

  const flagResetSteps: EventStep[] = [];
  for (let i = 0; i <= realmIndex; i++) {
    const flag = tournamentWinsAtRealmFlag(i);
    flagResetSteps.push({
      kind: 'flag',
      flag,
      value: '0',
      global: true,
    });
  }

  return [
    {
      kind: 'conditional',
      branches: [
        {
          condition: `realm < ${targetRealm} && contentRealmOverride < ${realmIndex}`,
          children: [
            ...flagIncrementSteps,
            {
              kind: 'conditional',
              branches: [
                {
                  condition: `${tournamentWinsAtRealmFlag(realmIndex)} >= 3`,
                  children: [
                    {
                      kind: 'speech',
                      character: announcer.name,
                      text: `He lingers after handing you the bag. "You just walked through a bracket full of cultivators above your realm. Again." He shakes his head. "The traders and the auction houses hear about runs like this. You're going to see the difference next time you're buying."`,
                    },
                    {
                      kind: 'setContentRealmOverride',
                      realm: targetRealm,
                    },
                    ...flagResetSteps,
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ];
};
