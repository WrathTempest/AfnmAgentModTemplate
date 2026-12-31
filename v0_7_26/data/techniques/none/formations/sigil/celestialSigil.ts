import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import formationCelestialSigilIconAsset from '../../../../../assets/techniques/formation/FormationCelestialSigil.png';
import { moonlight, sunlight } from '../../../celestial/celestial';
import { flag } from '../../../../../util/flag';

const formationCelestialSigilBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Celestial Sigil',
  icon: formationCelestialSigilIconAsset,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  combatImage: {
    image: formationCelestialSigilIconAsset,
    position: 'formation',
  },
  canStack: false,
  stacks: 1,
  tooltip: `Every <num>5</num> activations of your <name>Formation</name>, gain the following:
  <ul>
  <li>If you have <name>Sunlight</name> gain <num>1</num> stack of <name>Sunlight</name></li>
  <li>If you have <name>Moonlight</name> gain <num>1</num> stack of <name>Moonlight</name></li>
  </ul>`,
  stateTooltip: 'Activations: <num>{count}</num>',
  initialState: {
    count: '0',
  },
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'setState',
          key: 'count',
          value: {
            value: 1,
            stat: undefined,
            eqn: 'count + 1',
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: `count >= 5 && ${flag(sunlight.name)} > 0`,
          },
          buff: sunlight,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'buffSelf',
          condition: {
            kind: 'condition',
            condition: `count >= 5 && ${flag(moonlight.name)} > 0`,
          },
          buff: moonlight,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
        {
          kind: 'setState',
          key: 'count',
          condition: {
            kind: 'condition',
            condition: `count >= 5`,
          },
          value: {
            value: 0,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stats: undefined,
};

export const formationCelestialSigil: Technique = {
  name: 'Formation: Celestial Sigil',
  realm: 'qiCondensation',
  icon: formationCelestialSigilIconAsset,
  type: ['celestial', 'none'],
  noneType: 'Formation',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: formationCelestialSigilBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
