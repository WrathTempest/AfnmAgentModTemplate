import { MiscItem } from '../../../types';
import { flag } from '../../../util/flag';
import {
  mountainGuardianName,
  mountainGuardianFollow,
  mountainGuardianBound,
} from '../../characters/mountainGuardian';

import spiritIcon from '../../../assets/item/misc/guardianSpiritBellIcon.png';

export const guardianSpiritBell: MiscItem = {
  kind: 'misc',
  name: 'Guardian Spirit Bell',
  actions: [
    {
      name: 'Ring the bell',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `following_${flag(mountainGuardianName)}`,
              children: [
                { kind: 'breakParty', character: mountainGuardianName },
                ...mountainGuardianFollow.dissolveParty,
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'The tiger shifts behind the bell’s amber window as the bell rests in your palm and your thumb hovers over it.',
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Put the bell away',
                      children: [
                        {
                          kind: 'text',
                          text: 'You put the bell back into your spatial ring.',
                        },
                      ],
                    },
                    {
                      text: 'Empower the bell with your qi',
                      condition: {
                        kind: 'qi',
                        amount: 'realmqi',
                      },
                      children: [
                        {
                          kind: 'qi',
                          amount: '-realmqi',
                        },
                        {
                          kind: 'text',
                          text: 'You strike the bronze bell with your thumb. The tiger inside stretches through the metal, growing until its shoulders stand level with your waist. Warm fur brushes your wrist as it lowers its head beneath your hand.',
                        },
                        { kind: 'flag', flag: mountainGuardianBound, value: '1', global: true },
                        {
                          kind: 'addFollower',
                          character: mountainGuardianName,
                          followDef: mountainGuardianFollow,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  description:
    'A small golden tiger is visible through the amber window of a bronze bell. Its paws press against the inner surface when you warm the metal in your hand. Ring it to summon the guardian, or to return it to the bell while it is following you.',
  icon: spiritIcon,
  realm: 'meridianOpening',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
};
