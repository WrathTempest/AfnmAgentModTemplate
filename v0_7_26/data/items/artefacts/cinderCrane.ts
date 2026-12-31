import { lostTechniquesVfx } from '../../vfx/techniques/lost-techniques';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { Buff } from '../../../types/buff';
import { artefactPowerMult } from '../../../util/getExpectedPlayerPower';

// TODO: placeholder art (bifang flame + generic artefact technique icons) until bespoke cinder-crane art exists.
import craneIcon from '../../../assets/item/flame/CinderCrane.png';
import wingIcon from '../../../assets/item/artefact/techniques/icon9.png';
import stokeIcon from '../../../assets/item/artefact/techniques/icon15.png';

const stokedFlame: Buff = {
  vfx: [lostTechniquesVfx],
  name: 'Stoked Flame',
  icon: craneIcon,
  canStack: true,
  stacks: 1,
  stats: undefined,
  tooltip:
    'The next time you deal damage, deal an additional {damage.amount} damage per stack, then remove all stacks.',
  triggeredBuffEffects: [
    {
      trigger: 'use.damage',
      effects: [
        {
          kind: 'damage',
          amount: {
            // Triggered buff damage runs outside executeArtefactTechnique's realm-scaled scope.
            value: 0.3 * artefactPowerMult.lifeFlourishing,
            stat: 'artefactpower',
            eqn: 'stacks',
          },
        },
        {
          kind: 'negate',
        },
      ],
    },
  ],
};

const shelteringWing: ArtefactTechnique = {
  icon: wingIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
      targeting: 'all',
    },
  ],
};

const stokeTheFlame: ArtefactTechnique = {
  icon: stokeIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: stokedFlame,
      amount: {
        value: 1,
        stat: undefined,
      },
      targeting: 'all',
    },
  ],
};

export const cinderCrane: ArtefactItem = {
  vfx: [lostTechniquesVfx],
  kind: 'artefact',
  techniques: [
    shelteringWing,
    stokeTheFlame,
    shelteringWing,
    stokeTheFlame,
    shelteringWing,
    stokeTheFlame,
    shelteringWing,
    stokeTheFlame,
  ],
  name: 'Cinder Crane',
  description:
    'A small crane of living cinder, no bigger than two cupped hands, blue fire running down its feathers. Sputtering at the edge of extinguishment, it requires a spirit core to reawaken its flames for a while, upon which it will protect its bearer with blazing ferocity.',
  icon: craneIcon,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'lifeFlourishing',
  hiddenPotential: 12,
  valueTier: 0,
};
