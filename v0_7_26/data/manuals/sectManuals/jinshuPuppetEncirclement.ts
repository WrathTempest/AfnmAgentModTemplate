import { ManualItem } from '../../../types';
import { puppetPressure } from '../../techniques/weapon/manual/3/puppetPressure';
import { forgeBerserkDrone } from '../../techniques/weapon/3/forgeBerserkDrone';
import { igniteFurnace } from '../../techniques/weapon/2/igniteFurnace';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { fracturingHammer } from '../../techniques/weapon/3/fracturingHammer';
import { forgeUnstableAutomaton } from '../../techniques/weapon/2/forgeUnstableAutomaton';
import { forgeDancingAxe } from '../../techniques/weapon/2/forgeDancingAxe';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';

export const jinshuPuppetEncirclementManual: ManualItem = {
  name: 'Jinshu Puppet Encirclement',
  icon: puppetPressure.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: puppetPressure.name,
  style: {
    name: 'Jinshu Puppet Encirclement',
    stances: [
      {
        name: 'Form the Escort',
        stance: [
          forgeBerserkDrone.name,
          igniteFurnace.name,
          hammerAnvil.name,
          puppetPressure.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Close Ranks',
        stance: [
          forgeBerserkDrone.name,
          forgeUnstableAutomaton.name,
          forgeDancingAxe.name,
          reinforceWeaponry.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Strike from the Ring',
        stance: [
          forgeBerserkDrone.name,
          forgeFleetingShield.name,
          hammerFoe.name,
          reinforceWeaponry.name,
          fracturingHammer.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "Many scholars attribute the overwhelming might of the Jinshu Empire to their mastery of Weapon affinity qi, through which cultivators could forge pseudo-sentient weapons and automatons that fought alongside them. While Progenitor Te Jinshu's supreme realm ensured their dominance, even common officials wielded formidable power through these techniques, deploying multiple armaments and automaton assistants to overwhelm opponents before battle truly began. This manual introduces the fundamentals of such abilities, teaching the practitioner to press an opponent with a puppet whilst bringing their own weapon to bear.",
  stacks: 1,
  rarity: 'qitouched',
};
