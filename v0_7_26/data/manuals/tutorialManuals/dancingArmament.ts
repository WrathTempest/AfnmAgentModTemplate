import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';

import icon from '../../../assets/manual/weaponManual.png';
import { ManualItem } from '../../../types';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';

export const dancingArmamentManual: ManualItem = {
  name: 'Dancing Armament',
  icon: icon,
  realm: 'bodyForging',
  style: {
    name: 'Dancing Blade',
    stances: [
      {
        name: 'Forge Blade',
        stance: [hammerAnvil.name, forgeFleetingShield.name, forgeDancingSword.name],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'Dancing Blade',
        stance: [hammerAnvil.name, forgeFleetingShield.name, hammerFoe.name],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
    ],
  },
  kind: 'manual',
  highlightTechnique: forgeDancingSword.name,
  description:
    'The dancing swords of the Jinshu Empire could keep fighting whilst their masters worked at the forge. This manual teaches the handling of a single blade, within the reach of a disciple who can raise a little iron qi. The sword holds an opponent at a distance whilst the disciple hammers out a shield. Should the opponent get past the blade, the hammer is already in hand.',
  stacks: 1,
  rarity: 'qitouched',
};
