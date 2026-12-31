import { ManualItem } from '../../../types';
import { constructSynergization } from '../../techniques/weapon/manual/4/constructSynergization';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { armourUp } from '../../techniques/weapon/2/armourUp';
import { forgeUnstableGuardian } from '../../techniques/weapon/4/forgeUnstableGuardian';
import { forgeDancingSpear } from '../../techniques/weapon/3/forgeDancingSpear';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';

export const pairedPuppetAndBladeManual: ManualItem = {
  name: 'Paired Puppet and Blade',
  icon: constructSynergization.icon,
  realm: 'coreFormation',
  kind: 'manual',
  highlightTechnique: constructSynergization.name,
  style: {
    name: 'Paired Puppet and Blade',
    stances: [
      {
        name: 'Take Your Places',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          igniteFurnace.name,
          forgeFleetingShield.name,
          hammerFoe.name,
          forgeFleetingShield.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Arm the Guard',
        stance: [
          forgeBerserkDrone.name,
          armourUp.name,
          forgeFleetingShield.name,
          armourUp.name,
          forgeFleetingShield.name,
          forgeUnstableGuardian.name,
        ],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Set the Spear',
        stance: [
          forgeBerserkDrone.name,
          forgeDancingSpear.name,
          forgeFleetingShield.name,
          createWeakpoint.name,
          forgeFleetingShield.name,
          forgeUnstableAutomaton.name,
        ],
        stanceRule: { kind: 'opener', position: 2 },
      },
      {
        name: 'Temper the Pair',
        stance: [
          forgeBerserkDrone.name,
          hammerAnvil.name,
          forgeFleetingShield.name,
          constructSynergization.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
        ],
        stanceRule: { kind: 'opener', position: 3 },
      },
      {
        name: 'Trade Blows',
        stance: [
          forgeBerserkDrone.name,
          hammerFoe.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Find the Seam',
        stance: [
          forgeBerserkDrone.name,
          createWeakpoint.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
          reinforceWeaponry.name,
          forgeFleetingShield.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "This manual originates from a Jinshu family disciple who earned acceptance into the Nine Mountain Sect. In stark contrast to most of his kin, he eschewed the traditional path of dancing weapons and living puppets, which caused his expulsion and eventual adoption by the sect. Here he refined his techniques in the image of the fist arts. His style emphasized self improvement, forging the cultivator's own body into a weapon in its own right. One of his pupils applied the same circulation to a puppet and a dancing blade, joining the two so closely that tempering the blade could mend the puppet.",
  stacks: 1,
  rarity: 'qitouched',
};
