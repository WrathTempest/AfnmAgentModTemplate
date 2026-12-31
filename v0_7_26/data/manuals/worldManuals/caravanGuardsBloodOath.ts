import { ManualItem } from '../../../types';
import { sacrificialWard } from '../../techniques/blood/manual/1/sacrificialWard';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { cleanseBlood } from '../../techniques/blood/1/cleanseBlood';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const caravanGuardsBloodOathManual: ManualItem = {
  name: "Caravan Guard's Blood Oath",
  icon: sacrificialWard.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: sacrificialWard.name,
  style: {
    name: "Caravan Guard's Blood Oath",
    stances: [
      {
        name: 'Take the Oath',
        stance: [arterialEjection.name, sacrificialWard.name, cleanseBlood.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Lead the Column',
        stance: [arterialEjection.name, arterialEjection.name, arterialEjection.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Count the Cost',
        stance: [arterialEjection.name, clottedBarrier.name, consumeCorruption.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "A Blood cultivator once offered to guard a caravan for the price of a seat on the return journey. The merchants had heard enough of Ru Gong's disciples to demand a surety before they let him near their families. He rolled up his sleeve and taught them to recognise the ward he meant to use. At every renewal they would see whose blood had paid for it. The merchants took him on, and for many years a copy of his teachings travelled with their wagons.",
  stacks: 1,
  rarity: 'qitouched',
};
