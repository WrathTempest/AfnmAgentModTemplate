import { ManualItem } from '../../../types';
import { draconicVengeance } from '../../techniques/fist/manual/3/draconicVengeance';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { sacrificialThrow } from '../../techniques/fist/3/sacrificialThrow';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { surgingFist } from '../../techniques/fist/3/surgingFist';
import { meteorKick } from '../../techniques/fist/1/meteorKick';
import { craneStance } from '../../techniques/fist/1/craneStance';

export const phoenixReversalManual: ManualItem = {
  name: 'Phoenix Reversal',
  icon: draconicVengeance.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: draconicVengeance.name,
  style: {
    name: 'Phoenix Reversal',
    stances: [
      {
        name: 'Under the Wing',
        stance: [
          aggressiveAdvance.name,
          backstep.name,
          aggressiveAdvance.name,
          flashingFootwork.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Yielding Step',
        stance: [
          backstep.name,
          flashingFootwork.name,
          visualiseVictory.name,
          surgingFist.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: "Dragon's Answer",
        stance: [
          flashingFootwork.name,
          backstep.name,
          meteorKick.name,
          backstep.name,
          draconicVengeance.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Return Throw',
        stance: [
          flashingFootwork.name,
          backstep.name,
          craneStance.name,
          surgingFist.name,
          sacrificialThrow.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "Though eons have passed since a phoenix last graced the world, Ying Meihua's legendary encounter remains etched in cultivation history. Her teachings painted such a vivid picture that countless renditions of its abilities still circulate throughout the realms, each attempting to capture the beauty and terrible grace she witnessed. This manual embodies that duality, preserving the phoenix's majesty while serving as a stark warning: cross such a creature, and harsh consequences will follow.",
  stacks: 1,
  rarity: 'qitouched',
};
