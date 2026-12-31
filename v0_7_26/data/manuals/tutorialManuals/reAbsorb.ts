import icon from '../../../assets/manual/bloodManual.png';
import { arterialEjection } from '../../techniques/blood/1/arterialEjection';
import { ManualItem } from '../../../types';
import { consumeCorruption } from '../../techniques/blood/1/consumeCorruption';

export const reAbsorbManual: ManualItem = {
  name: 'Re-Absorb',
  icon: icon,
  realm: 'bodyForging',
  style: {
    name: 'Re-Absorb',
    stances: [
      {
        name: 'Ejected Re-absorption',
        stance: [arterialEjection.name, arterialEjection.name, consumeCorruption.name],
      },
    ],
  },
  kind: 'manual',
  highlightTechnique: consumeCorruption.name,
  description:
    "Few of Ru Gong's teachings have caused as much suffering through incomplete instruction as the art of expelling one's own blood. The outward stroke is plain enough for anyone who has seen it performed to imitate. What happens within the body afterwards is harder to discern. This manual preserves the return circulation, by which a cultivator draws upon the corruption left in his blood to restore his strength.",
  stacks: 1,
  rarity: 'qitouched',
};
