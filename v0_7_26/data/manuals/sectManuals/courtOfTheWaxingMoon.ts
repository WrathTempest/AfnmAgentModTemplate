import { ManualItem } from '../../../types';
import { lunarRegalia } from '../../techniques/celestial/manual/2/lunarRegalia';
import { moonrise } from '../../techniques/celestial/1/moonrise';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { chillingRadiance } from '../../techniques/celestial/2/chillingRadiance';
import { sunStrike } from '../../techniques/celestial/1/sunStrike';
import { moonStrike } from '../../techniques/celestial/1/moonStrike';
import { lunarRebuke } from '../../techniques/celestial/2/lunarRebuke';

export const courtOfTheWaxingMoonManual: ManualItem = {
  name: 'Court of the Waxing Moon',
  icon: lunarRegalia.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: lunarRegalia.name,
  style: {
    name: 'Court of the Waxing Moon',
    stances: [
      {
        name: 'Lift the Moon',
        stance: [moonrise.name, lunarRegalia.name, moonrise.name, moonveil.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Draw the Veil',
        stance: [moonrise.name, chillingRadiance.name, sunStrike.name, moonStrike.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Strike from the Veil',
        stance: [moonrise.name, lunarRebuke.name, sunStrike.name, moonStrike.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'The celestial bodies possess deep power, and by utilizing Celestial affinity techniques one can tap into that vast reserve. Locally altering the position of these heavenly spheres creates worldshaking effects that grant mastery over the battlefield itself. Whilst this manual focuses on the manipulation of lunar energies and their gentler nature, do not be deceived. With proper control, even the soft light of the moon can unleash devastating fury.',
  stacks: 1,
  rarity: 'qitouched',
};
