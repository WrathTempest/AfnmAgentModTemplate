import {
  BuffEffect,
  elementToName,
  Technique,
  TechniqueElement,
  techniqueElements,
} from '../../../types';
import { tr } from '../../../util/translation';

import icon from '../../../assets/techniques/origin/sixfoldResonanceStance.png';

import bloodIcon from '../../../assets/blessing/bloodAttunement.png';
import blossomIcon from '../../../assets/blessing/blossomAttunement.png';
import celestialIcon from '../../../assets/blessing/celestialAttunement.png';
import cloudIcon from '../../../assets/blessing/cloudAttunement.png';
import fistIcon from '../../../assets/blessing/fistAttunement.png';
import weaponIcon from '../../../assets/blessing/weaponAttunement.png';

const iconMap: Record<TechniqueElement, string> = {
  blood: bloodIcon,
  blossom: blossomIcon,
  celestial: celestialIcon,
  cloud: cloudIcon,
  fist: fistIcon,
  weapon: weaponIcon,
  none: '',
};

export const sixfoldResonanceStance: Technique = {
  name: 'Sixfold Resonance Stance',
  icon,
  type: 'origin',
  realm: 'pillarCreation',
  stanceRestriction: 'opener',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Sixfold Resonance Stance',
        icon,
        canStack: false,
        stats: undefined,
        type: 'origin',
        tooltip: `Each time you use a <name>Blood</name>, <name>Blossom</name>, <name>Celestial</name>, <name>Cloud</name>, <name>Fist</name>, or <name>Weapon</name> technique, gain <num>1</num> stack of the corresponding <name>Resonance</name>. Additionally, for each unique <name>Resonance</name> gain additional effects. Removed at the end of the round.
        <br/><br/>
        <num>3</num> <name>Resonances</name>: After each technique, deal {damage.amount} damage.
        <br/>
        <num>4</num> <name>Resonances</name>: After each technique, gain {barrier.amount} barrier.
        <br/>
        <num>5</num> <name>Resonances</name>: After each technique, heal {heal.amount} health.
        <br/>
        <num>6</num> <name>Resonances</name>: Each resonance effect triggers twice.`,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 3`,
            },
            amount: {
              value: 0.7,
              stat: 'power',
            },
          },
          {
            kind: 'damage',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 6`,
            },
            amount: {
              value: 0.7,
              stat: 'power',
            },
          },

          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 4`,
            },
            amount: {
              value: 0.5,
              stat: 'power',
            },
          },
          {
            kind: 'barrier',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 6`,
            },
            amount: {
              value: 0.5,
              stat: 'power',
            },
          },

          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 5`,
            },
            amount: {
              value: 0.35,
              stat: 'power',
            },
          },
          {
            kind: 'heal',
            condition: {
              kind: 'condition',
              condition: `unique_sixfoldResonance >= 6`,
            },
            amount: {
              value: 0.35,
              stat: 'power',
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
        triggeredBuffEffects: [
          ...techniqueElements
            .filter((e) => e !== 'none')
            .map(
              (
                e,
              ): {
                trigger: string;
                effects: BuffEffect[];
              } => ({
                trigger: 'use.' + e,
                effects: [
                  {
                    kind: 'buffSelf',
                    buff: {
                      name: `${elementToName[e]} Resonance`,
                      displayName: tr(`${elementToName[e]} Resonance`),
                      icon: iconMap[e],
                      canStack: true,
                      stats: {
                        power: {
                          value: 0.05,
                          stat: 'power',
                        },
                      },
                      onRoundEffects: [
                        {
                          kind: 'add',
                          amount: {
                            value: -1,
                            stat: undefined,
                          },
                        },
                      ],
                      stacks: 1,
                      flag: 'sixfoldResonance',
                    },
                    amount: {
                      value: 1,
                      stat: undefined,
                    },
                  },
                ],
              }),
            ),
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
