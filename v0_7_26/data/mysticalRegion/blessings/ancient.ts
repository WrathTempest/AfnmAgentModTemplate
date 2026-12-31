import { Blessing, Buff } from '../../../types';
import icon1 from '../../../assets/blessing/ancientArrogance.png';
import icon2 from '../../../assets/blessing/beserkingRage.png';
import icon3 from '../../../assets/blessing/rejectingAura.png';

const over70Buff: Buff = {
  name: 'Ancient Arrogance',
  icon: icon1,
  canStack: false,
  stats: {
    power: {
      value: 0.3,
      stat: 'power',
    },
    protection: {
      value: 85,
      stat: undefined,
    },
  },
  stacks: 1,
};

const under40Buff: Buff = {
  name: 'Berserking Rage',
  icon: icon2,
  canStack: false,
  stats: {
    power: {
      value: 0.65,
      stat: 'power',
    },
    protection: {
      value: 55,
      stat: undefined,
    },
  },
  stacks: 1,
};

const powerDebuff: Buff = {
  name: 'Suppressing Aura',
  icon: icon3,
  canStack: true,
  stats: {
    weakness: {
      value: 6,
      stat: undefined,
      scaling: `stacks`,
    },
  },
  stacks: 1,
};

export const ancientBuff: Buff = {
  name: 'The Ancients',
  icon: icon3,
  canStack: false,
  stats: undefined,
  tooltip: `At the start of combat gain <name>Ancient Arrogance</name>.<br>At the start of each round if health is below <num>70%</num> then remove <name>Ancient Arrogance</name>. Additionally, if health is below <num>40%</num> gain <name>Berserking Rage</name>.<br>Before each technique inflict <num>1</num> stack of <name>Suppressing Aura</name>.<br>If an enemy with this curse were to fall, it instead survives, restoring <num>25%</num> of their max health, and receiving <num>100%</num> damage resistance until the end of the round.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffTarget',
      buff: powerDebuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onCombatStartEffects: [
    {
      kind: 'buffSelf',
      buff: over70Buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  onRoundStartEffects: [
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'hp',
        mode: 'less',
        percentage: 70,
      },
      buff: over70Buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'hp',
        mode: 'less',
        percentage: 40,
      },
      buff: under40Buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
  combatImage: undefined,
  endurePercent: 0.25,
};

export const ancientBlessing: Blessing = {
  buff: ancientBuff,
  stacks: 1,
  rarity: 'mundane',
  restriction: 'custom',
};
