import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { flag } from '../../../util/flag';

import icon from '../../../assets/item/artefact/MakersEffigy.png';
import shapeIcon from '../../../assets/item/artefact/techniques/icon9.png';
import knitIcon from '../../../assets/item/artefact/techniques/icon3.png';

// Reward artefact from the Maker shard delve. The Maker's gift was true life that
// finished growing on its own. Knit slowly adds Taking Shape, and each stack raises
// the effigy's artefact power so its Shape strikes harder the more of itself it has
// formed, with an added portion of damage for every 8 stacks. Eight techniques:
// realm index (6) + 2.
const takingShape: Buff = {
  name: 'Taking Shape',
  icon: shapeIcon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.03,
      stat: 'artefactpower',
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const shape: ArtefactTechnique = {
  icon: shapeIcon,
  tooltip: 'Deal {[0].amount} damage, increased by <num>+100%</num> per <num>8</num> <name>Taking Shape</name>.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        eqn: `1 + floor(${flag(takingShape.name)} / 8)`,
      },
    },
  ],
};

const knit: ArtefactTechnique = {
  icon: knitIcon,
  effects: [{ kind: 'buffSelf', buff: takingShape, amount: { value: 1, stat: undefined } }],
};

export const makersEffigy: ArtefactItem = {
  kind: 'artefact',
  techniques: [knit, shape, knit, shape, shape, knit, shape, shape],
  name: "Maker's Effigy",
  description:
    'Grey clay packed around a sliver of qi-bone and pressed into a vague approximation of a curled creature. The spine, the ribs, and the small blunt skull are finished work. One ear is still a smooth bud and three of its four feet end in rounded stumps where the clay has dried and cracked back from the bone.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
};
