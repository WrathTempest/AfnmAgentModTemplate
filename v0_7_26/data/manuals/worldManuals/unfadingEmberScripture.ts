import { ManualItem } from '../../../types';
import { eternalCinders } from '../../techniques/celestial/manual/3/eternalCinders';
import { sunrise } from '../../techniques/celestial/1/sunrise';
import { intensifyLight } from '../../techniques/celestial/2/intensifyLight';
import { dawnFlash } from '../../techniques/celestial/3/dawnFlash';
import { dayspring } from '../../techniques/celestial/3/dayspring';
import { moonveil } from '../../techniques/celestial/1/moonveil';
import { middayRejuvenation } from '../../techniques/celestial/2/middayRejuvenation';
import { moonStrike } from '../../techniques/celestial/1/moonStrike';

export const unfadingEmberScriptureManual: ManualItem = {
  name: 'Unfading Ember Scripture',
  icon: eternalCinders.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: eternalCinders.name,
  style: {
    name: 'Unfading Ember Scripture',
    stances: [
      {
        name: 'Kindle at Dawn',
        stance: [
          sunrise.name,
          eternalCinders.name,
          sunrise.name,
          intensifyLight.name,
          dawnFlash.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Carry the Ember',
        stance: [
          dayspring.name,
          eternalCinders.name,
          moonveil.name,
          middayRejuvenation.name,
          moonStrike.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    "The healers who tended the survivors of Lu Bu Lin's battles sometimes found a solar burn still bright beneath the skin well after nightfall. For years this was taken as a measure of the progenitor's extraordinary power. A lesser cultivator discovered that even a modest ember could be kept alive if the next solar strike fell before it cooled. The style set down here grew from that discovery. Give your opponent time to breathe and the work of a dozen exchanges may be lost.",
  stacks: 1,
  rarity: 'qitouched',
};
