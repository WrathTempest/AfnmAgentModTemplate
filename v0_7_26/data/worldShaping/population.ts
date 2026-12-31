import { schoolBattleLoadouts } from '../../battle/content';
import type { SectBattleBuild } from '../../types/battle';
import { lifeformMap, lifeforms } from '../life/forms/forms';
import type { LifeForm } from '../../types/life';
import { arrayArchitect } from '../life/forms/tier2/enlightened/arrayArchitect';
import { crimsonScribe } from '../life/forms/tier2/enlightened/crimsonScribe';
import { phantomScribe } from '../life/forms/tier2/enlightened/phantomScribe';
import { mirrorSage } from '../life/forms/tier2/illusionist/mirrorSage';
import { nightmareWeaver } from '../life/forms/tier2/illusionist/nightmareWeaver';
import { phantasmalBastion } from '../life/forms/tier2/illusionist/phantasmalBastion';
import { destinedHarbinger } from '../life/forms/tier2/fatewoven/destinedHarbinger';
import { fateConduit } from '../life/forms/tier2/fatewoven/fateConduit';
import { fatespinner } from '../life/forms/tier2/fatewoven/fatespinner';

/** Preserve the order of the original resident pool across changes to the evolution menus.
 * Other branches join the pool automatically, ordered by parent species and role. */
const branches = new Map(
  [
    arrayArchitect,
    crimsonScribe,
    phantomScribe,
    mirrorSage,
    nightmareWeaver,
    phantasmalBastion,
    destinedHarbinger,
    fateConduit,
    fatespinner,
  ].map((parent, order) => [parent.species, order]),
);

export function populationOrder(a: LifeForm, b: LifeForm) {
  const first = branches.get(a.parentSpecies ?? '') ?? branches.size;
  const second = branches.get(b.parentSpecies ?? '') ?? branches.size;
  return (
    first - second ||
    (a.parentSpecies ?? '').localeCompare(b.parentSpecies ?? '', 'en') ||
    a.role.localeCompare(b.role, 'en') ||
    a.species.localeCompare(b.species, 'en')
  );
}

export function familyOf(form: LifeForm, forms: ReadonlyMap<string, LifeForm>) {
  const visited = new Set<string>();
  while (form.parentSpecies && !visited.has(form.species)) {
    visited.add(form.species);
    const parent = forms.get(form.parentSpecies);
    if (!parent) return;
    form = parent;
  }
  return form;
}

/** Resolve the manifested figment's families in loadout order, primary first. */
export function worldPopulation(
  primarySpecies?: LifeForm['species'],
  secondarySpecies?: LifeForm['species'],
) {
  const primary = primarySpecies ? lifeformMap[primarySpecies] : undefined;
  const secondary = secondarySpecies ? lifeformMap[secondarySpecies] : undefined;
  const forms = new Map(lifeforms.map((f) => [f.species, f]));
  const families = new Set<LifeForm>();
  for (const f of [primary, secondary]) {
    if (!f) continue;
    const family = familyOf(f, forms);
    if (family) families.add(family);
  }
  return { primary, secondary, families };
}

export function familyLoadouts(families: Iterable<LifeForm>) {
  const builds: SectBattleBuild[] = [];
  for (const family of families) {
    if (!family.worldAffinity) continue;
    for (const { martial, special, utility, finisher, lifesaving } of schoolBattleLoadouts(
      family.worldAffinity.school,
    )) {
      if (special && utility && finisher && lifesaving)
        builds.push({
          name: martial.name,
          arts: { martial, special, utility, finisher, lifesaving },
        });
    }
  }
  return builds;
}
