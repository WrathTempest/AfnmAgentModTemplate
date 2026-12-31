import { ManualItem } from '../../../types';
import { puppetSalvage } from '../../techniques/weapon/manual/2/puppetSalvage';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';

export const yuMaiRearguardDrillsManual: ManualItem = {
  name: 'Yu Mai Rearguard Drills',
  icon: puppetSalvage.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: puppetSalvage.name,
  style: {
    name: 'Yu Mai Rearguard Drills',
    stances: [
      {
        name: 'Brace the Gallery',
        stance: [
          igniteFurnace.name,
          hammerAnvil.name,
          forgeUnstableAutomaton.name,
          puppetSalvage.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Strip the Frame',
        stance: [
          forgeDancingAxe.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Rearm the Guard',
        stance: [
          forgeDancingAxe.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'The narrow galleries of Yu Mai favoured a small puppet. It could pass beneath the props two abreast with a miner, and two men could carry it out if its legs failed. In a retreat even that modest burden cost lives. The Jade Serpent foremen taught their escorts to strip a ruined frame where it fell, using the sound metal to repair the puppets still holding the passage. For generations the first test of a new escort was to bring his partner home through a tunnel littered with broken constructs.',
  stacks: 1,
  rarity: 'qitouched',
};
