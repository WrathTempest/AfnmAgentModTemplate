import { ManualItem } from '../../../types';
import { woundGathering } from '../../techniques/blood/manual/1/woundGathering';
import { clottedBarrier } from '../../techniques/blood/1/clottedBarrier';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';

export const returningBloodCirculationManual: ManualItem = {
  name: 'Returning Blood Circulation',
  icon: woundGathering.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: woundGathering.name,
  style: {
    name: 'Returning Blood Circulation',
    stances: [
      {
        name: 'Close the Wound',
        stance: [clottedBarrier.name, woundGathering.name, consumeCorruption.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Keep the Reserve',
        stance: [clottedBarrier.name, arterialEjection.name, consumeCorruption.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Return the Blood',
        stance: [arterialEjection.name, clottedBarrier.name, consumeCorruption.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    'The teachings of Progenitor Ru Gong hold that nothing but your body is needed to reach ascension. Such simple words have often been debated through the ages, on if that is in itself evil. This manual presents the simplest form taught by those who believe it to be righteous, to eject your blood in a sudden explosive attack then draw it back into yourself to restore what was lost.',
  stacks: 1,
  rarity: 'qitouched',
};
