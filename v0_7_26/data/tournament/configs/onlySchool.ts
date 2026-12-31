import { Buff } from '../../../types/buff';
import { TechniqueElement, techniqueElements } from '../../../types/element';
import { tr } from '../../../util/translation';
import { crystalsIMap } from '../../items/technique/crystal';

const tournamentDisplayNames = {
  'Diao Gian': tr('Diao Gian Tournament'),
  'Dong Tiang': tr('Dong Tiang Tournament'),
  'Lu Bu Lin': tr('Lu Bu Lin Tournament'),
  'Ru Gong': tr('Ru Gong Tournament'),
  'Te Jinshu': tr('Te Jinshu Tournament'),
  'Ying Meihua': tr('Ying Meihua Tournament'),
};

/**
 * The participant buff a single-school tournament puts on every entrant: every
 * school but its own is switched off, so the platform only sees that one art.
 */
export const onlySchool = (
  tournamentName: keyof typeof tournamentDisplayNames,
  school: TechniqueElement,
): Buff => {
  const stats: Buff['stats'] = {};
  for (const element of techniqueElements) {
    if (element === school) continue;
    stats[`${element}Disabled`] = { value: 1, stat: undefined };
  }

  return {
    name: `${tournamentName} Tournament`,
    displayName: tournamentDisplayNames[tournamentName],
    icon: crystalsIMap[school].icon,
    canStack: false,
    stats,
    stacks: 1,
  };
};
