import { Buff, Technique } from '../../../../../types';
import {
  clouds,
  galeAspect,
  galeAspectName,
  mistAspect,
  mistAspectName,
  thunderAspect,
  thunderAspectName,
} from '../../cloud';
import stormSAssaultIconAsset from '../../../../../assets/techniques/cloud/StormsAssault.png';
import mistAssaultIconAsset from '../../../../../assets/techniques/cloud/MistAssault.png';
import thunderAssaultIconAsset from '../../../../../assets/techniques/cloud/ThunderAssault.png';
import galeAssaultIconAsset from '../../../../../assets/techniques/cloud/GaleAssault.png';

const galeDebuff: Buff = {
  name: 'Gale Assault',
  icon: galeAssaultIconAsset,
  canStack: true,
  stats: {
    vulnerability: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 45,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  type: `cloud`,
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  buffType: 'Assault',
};

const thunderDebuff: Buff = {
  name: 'Thunder Assault',
  icon: thunderAssaultIconAsset,
  canStack: true,
  stats: {
    barrierBoost: {
      value: -1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: -45,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  type: `cloud`,
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  buffType: 'Assault',
};

const mistDebuff: Buff = {
  name: 'Mist Assault',
  icon: mistAssaultIconAsset,
  canStack: true,
  stats: {
    weakness: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 45,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  type: `cloud`,
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  buffType: 'Assault',
};

export const stormsAssault: Technique = {
  name: "Storm's Assault",
  icon: stormSAssaultIconAsset,
  type: 'cloud',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  maxInstances: 1,
  tooltip: `Inflict {buffTarget.amount} of an <name>Assault</name> per <num>10</num> stacks of the matching <name>Storm Aspect</name>.
  <br>&bull; <name>Gale</name>: <num>1%</num> Vulnerability up to a maximum of <num>45%</num>.
  <br>&bull; <name>Mist</name>: <num>1%</num> Weakness up to a maximum of <num>45%</num>.
  <br>&bull; <name>Thunder</name>: <num>-1%</num> Barrier Boost up to a maximum of <num>-45%</num>.
  <br><name>Assaults</name> halve at the end of each round.`,
  costs: [
    {
      buff: clouds,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'buffTarget',
      buff: galeDebuff,
      condition: {
        kind: 'buff',
        buff: galeAspect,
        count: 0,
        mode: 'more',
        hideBuff: true,
      },
      amount: {
        value: 1,
        stat: undefined,
        eqn: `${galeAspectName} / 10`,
      },
    },
    {
      kind: 'buffTarget',
      buff: mistDebuff,
      condition: {
        kind: 'buff',
        buff: mistAspect,
        count: 0,
        mode: 'more',
        hideBuff: true,
      },
      amount: {
        value: 1,
        stat: undefined,
        eqn: `${mistAspectName} / 10`,
      },
    },
    {
      kind: 'buffTarget',
      buff: thunderDebuff,
      condition: {
        kind: 'buff',
        buff: thunderAspect,
        count: 0,
        mode: 'more',
        hideBuff: true,
      },
      amount: {
        value: 1,
        stat: undefined,
        eqn: `${thunderAspectName} / 10`,
      },
    },
  ],
};
