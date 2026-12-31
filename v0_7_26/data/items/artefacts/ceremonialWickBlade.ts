import { lostTechniquesVfx } from '../../vfx/techniques/lost-techniques';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import slashIcon from '../../../assets/item/artefact/techniques/icon11.png';
import burningIcon from '../../../assets/item/artefact/techniques/icon15.png';
import iconAsset from '../../../assets/item/artefact/ceremonialWickblade.png';

const burningWickBuff: Buff = {
  vfx: [lostTechniquesVfx],
  name: 'Burning Wick',
  icon: burningIcon,
  canStack: true,
  stats: undefined,
  tooltip: `Before each technique, gain <num>2</num> stacks of <name>Burning Wick</name>. At <num>6</num> stacks, consume <name>Burning Wick</name> to deal {damage.amount} damage.`,
  beforeTechniqueEffects: [
    {
      kind: 'add',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 6,
        mode: 'less',
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 6,
        mode: 'equal',
      },
      amount: {
        value: 4,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 6,
        mode: 'equal',
      },
    },
  ],
  onRoundEffects: [],
  stacks: 1,
};

const burningSlash: ArtefactTechnique = {
  icon: slashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'artefactpower',
      },
    },
  ],
};

const burningWick: ArtefactTechnique = {
  icon: burningIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: burningWickBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const ceremonialWickblade: ArtefactItem = {
  vfx: [lostTechniquesVfx],
  kind: 'artefact',
  techniques: [
    burningWick,
    burningSlash,
    burningSlash,
    burningWick,
    burningSlash,
    burningSlash,
    burningSlash,
  ],
  name: 'Ceremonial Wickblade',
  description:
    "A blade used by the elite castes during ceremonial processions and duels of honor. The middle line resembles a wick that would glow when injected with qi, to symbolize purity and harmony with one's flame. An empire's pride would practice beautiful blade dances that would leave trails of the center most glow, slowly drawing out the forms that originally guided the world to the glory it reached.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const ceremonialWickblades = [ceremonialWickblade];
