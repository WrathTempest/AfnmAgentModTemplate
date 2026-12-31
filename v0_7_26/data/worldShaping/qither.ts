import originIcon from '../../assets/item/pillarShard/ConvergenceoftheThree.png';
import meridianIcon from '../../assets/item/pillarShard/Confluence.png';
import condensationIcon from '../../assets/item/pillarShard/BloomcoreNodule.png';
import coreIcon from '../../assets/item/pillarShard/CrownoftheUnyielding.png';
import type { QitherSkill } from '../../types/worldShaping';
import type { LifeForm } from '../../types/life';
import { realmToName, type Realm } from '../../types/realm';
import { tr } from '../../util/translation';
import { lifeforms } from '../life/forms/forms';

export const originTechniques: QitherSkill = {
  id: 'origin',
  displayName: 'Origin Techniques',
  description: 'Unlock sect loadouts and figment arts from the six origin schools.',
  icon: originIcon,
  cost: 1,
  effect: { kind: 'originTechniques' },
};

const advancements: QitherSkill[] = [];
const ranks: { realm: Realm; cost: number; icon: string }[] = [
  { realm: 'meridianOpening', cost: 2, icon: meridianIcon },
  { realm: 'qiCondensation', cost: 4, icon: condensationIcon },
  { realm: 'coreFormation', cost: 6, icon: coreIcon },
];
for (const { realm, cost, icon } of ranks) {
  advancements.push({
    id: realm,
    displayName: realmToName[realm],
    cost,
    icon,
    parent: advancements.at(-1) ?? originTechniques,
    description: tr('Advance all sect units to {realm}.', { realm: realmToName[realm] }),
    effect: { kind: 'unitRealm', realm },
  });
}

export function qitherSkills(families: readonly LifeForm[]): QitherSkill[] {
  const species = lifeforms.filter((f) => f.worldAffinity && !families.includes(f));
  return [
    originTechniques,
    ...species.map((lifeForm): QitherSkill => ({
      id: 'species.' + lifeForm.species,
      displayName: lifeForm.species,
      icon: lifeForm.portrait ?? lifeForm.image,
      description: tr(
        'Welcome the {species} family. Unlock its biome, sect loadouts and figment arts.',
        { species: lifeForm.species },
      ),
      parent: originTechniques,
      cost: 3,
      effect: { kind: 'species', lifeForm },
    })),
    ...advancements,
  ];
}
