import type { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { bloodCorruption } from '../../../blood/blood';
import { fungalBuffType } from '../../../blossom/blossom';
import { sunlight, moonlight } from '../../../celestial/celestial';
import annihilationIcon from '../../../../../assets/techniques/tri/annihilationOfAllThings.png';
import { annihilationVfx } from '../../../../vfx/signatures/annihilation';

export const annihilationOfAllThings: Technique = {
  vfx: [annihilationVfx],
  name: 'Annihilation of All Things',
  icon: annihilationIcon,
  type: ['blood', 'blossom', 'celestial'],
  realm: 'pillarCreation',
  stanceRestriction: 'finisher',
  dropletCost: 4,
  maxInstances: 1,
  disableCrystalDrop: true,
  tooltip:
    'Deal {damage.amount} damage, increased by <num>3%</num> per <name>Blood Corruption</name>, <num>3%</num> for every <num>10</num> stacks of any <name>Fungal</name>, and <num>3%</num> per sum of <name>Sunlight</name> and <name>Moonlight</name>. Bonuses multiply across schools.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        eqn: `(1 + 0.03 * ${flag(bloodCorruption.name)}) * (1 + 0.03 * floor(${flag(fungalBuffType)} / 10)) * (1 + 0.03 * (${flag(sunlight.name)} + ${flag(moonlight.name)}))`,
      },
    },
  ],
};
