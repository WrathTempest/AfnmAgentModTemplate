import { TechniqueItem } from '../../../types/item';
import { TechniqueElement } from '../../../types/element';
import { techniques } from '../../techniques/techniques';
import { tr } from '../../../util/translation';
import { manualTechniqueNames } from '../../techniques/manualTechniques';

export const techniqueItems: TechniqueItem[] = techniques
  .filter((e) => e.realm && !manualTechniqueNames.has(e.name))
  .map((e) => {
    const type = e.type;
    const itemElement: TechniqueElement =
      type === 'origin' || type === undefined
        ? 'none'
        : Array.isArray(type)
          ? (type[0] ?? 'none')
          : type;
    return {
      subKind: 'technique',
      technique: e.name,
      kind: 'technique',
      name: e.name,
      // Renamed techniques keep the internal name as their key; without propagating the
      // displayName the item shows the internal name, which is never extracted for translation.
      displayName: e.displayName,
      element: itemElement,
      description: tr("The knowledge of how to perform the '{e_name}' technique.", {
        e_name: e.displayName ?? e.name,
      }),
      icon: e.icon,
      stacks: 1,
      rarity: 'mundane',
      realm: e.realm!,
    };
  });
