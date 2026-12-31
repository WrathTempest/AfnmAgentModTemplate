import { ManualItem } from '../../../types';
import { scrapCollecter } from '../../techniques/weapon/manual/1/scrapCollector';
import { hammerAnvil } from '../../techniques/weapon/1/hammerAnvil';
import { forgeDancingSword } from '../../techniques/weapon/1/forgeDancingSword';
import { reinforceWeaponry } from '../../techniques/weapon/1/reinforceWeaponry';
import { hammerFoe } from '../../techniques/weapon/1/hammerFoe';
import { createWeakpoint } from '../../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../../techniques/weapon/1/forgeFleetingShield';

export const ironGleaningMethodManual: ManualItem = {
  name: 'Iron Gleaning Method',
  icon: scrapCollecter.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: scrapCollecter.name,
  style: {
    name: 'Iron Gleaning Method',
    stances: [
      {
        name: 'Sweep the Forge',
        stance: [hammerAnvil.name, scrapCollecter.name, forgeDancingSword.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Temper the Edge',
        stance: [reinforceWeaponry.name, hammerFoe.name, createWeakpoint.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Find the Flaw',
        stance: [reinforceWeaponry.name, forgeFleetingShield.name, createWeakpoint.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'The soul-like infusions of steel is what makes Weapon affinity techniques alluring to cultivators across the world, for an array of weapons or an army of metal soldiers can overwhelm any foe. Such power defined the style popularized by Progenitor Te Jinshu and his mechanical empire before its expungement, yet this path carries a fatal flaw: deep affinity with metals renders practitioners nearly incapable of healing injuries during combat. Survival depends entirely on armaments and puppets preventing harm in the first place.',
  stacks: 1,
  rarity: 'qitouched',
};
