import { advancingFist } from '../../techniques/fist/1/advancingFist';
import { palmBlast } from '../../techniques/fist/1/palmBlast';

import icon from '../../../assets/manual/fistManual.png';
import { ManualItem } from '../../../types';

export const advancingFistManual: ManualItem = {
  name: 'Advancing Fist Manual',
  icon: icon,
  realm: 'bodyForging',
  style: {
    name: 'Advancing Palm',
    stances: [
      {
        name: 'Advancing Palm',
        stance: [advancingFist.name, advancingFist.name, palmBlast.name],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
    ],
  },
  kind: 'manual',
  highlightTechnique: advancingFist.name,
  description:
    "The Advancing Palm takes its name from the last blow of the form. The first two are delivered with a closed fist, each carrying the disciple a step further into his opponent's guard. Only then does he open his hand and release the Flow he has gathered. Much of the manual is given over to those first two steps. Without them even a well-placed palm strike has little force.",
  stacks: 1,
  rarity: 'qitouched',
};
