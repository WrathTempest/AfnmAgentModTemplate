import { returningSeals } from '../data/items/talisman/returningSeal';
import { reserveJades } from '../data/items/talisman/reserveJade';
import { suspendedBells } from '../data/items/artefacts/suspendedBell';
import { counterweightVessels } from '../data/items/artefacts/counterweightVessel';
import { crossedChambersRobes } from '../data/items/clothing/crossedChambersRobe';
import { reversalPlates } from '../data/items/clothing/reversalPlate';
import { trialRelicName } from '../data/items/heavenfall/trialRelics';
import { coreFormationTrialRelic } from '../data/items/heavenfall/coreFormationTrialRelic';
import { techniqueMap } from '../data/techniques/techniques';
import { techniqueElements, type TechniqueElement } from '../types/element';
import { relicEquipmentSlots, type EquipmentAttunement, type Item, type ItemDesc, type RelicEquipmentSlot } from '../types/item';
import type { CombatUsageBias } from '../types/reduxState';
import { realms, type Realm } from '../types/realm';
import { getAttunementMastery } from './attunements';
import { chooseWithCombatBias } from './combatUsageBias';
import { getTechniqueTypes } from './techniqueTypes';

export const isUnidentifiedRelic = (item: Item): boolean =>
  Boolean(item.relic || item.name === coreFormationTrialRelic.name);

export const getRelicAttunementCount = (realm: Realm): number =>
  2 + realms.indexOf(realm) - realms.indexOf('coreFormation');

const equipmentPool = (realm: Realm, slot: RelicEquipmentSlot): Item[] =>
  (slot === 'clothing' ? [...crossedChambersRobes, ...reversalPlates] : slot === 'artefact' ? [...suspendedBells, ...counterweightVessels] : [...returningSeals, ...reserveJades]).filter((item) =>
    item.kind === slot && item.realm === realm && !item.corruption &&
    !item.upgradedFrom && !item.actions?.length,
  );

const techniquePool = (realm: Realm, school: TechniqueElement) =>
  Object.values(techniqueMap).filter((technique) =>
    technique.realm && realms.indexOf(technique.realm) <= realms.indexOf(realm) &&
    getTechniqueTypes(technique).includes(school) &&
    Object.keys(technique.upgradeMasteries ?? {}).some((key) => getAttunementMastery(technique, key)),
  );

/** Only school, realm and slot are rolled here. Attunements remain unknown. */
export function rollRelic(
  realm: Realm,
  bias: CombatUsageBias | undefined,
  options: { school?: TechniqueElement; slot?: RelicEquipmentSlot } = {},
  random: () => number = Math.random,
): ItemDesc | undefined {
  const schools = techniqueElements.filter((school) =>
    (!options.school || school === options.school) && techniquePool(realm, school).length > 0,
  );
  const school = chooseWithCombatBias(schools, (candidate) => bias?.schools[candidate] ?? 0, random, 0.05);
  const slots = relicEquipmentSlots.filter((slot) =>
    (!options.slot || slot === options.slot) && equipmentPool(realm, slot).length > 0,
  );
  const slot = chooseWithCombatBias(slots, () => 0, random);
  return school && slot ? { name: trialRelicName(school, realm, slot), stacks: 1 } : undefined;
}

export function revealRelic(
  relic: Item,
  bias: CombatUsageBias | undefined,
  random: () => number = Math.random,
): ItemDesc | undefined {
  if (!relic.relic || relic.realm === 'any') return undefined;
  const { school, slot } = relic.relic;
  const pool = equipmentPool(relic.realm, slot);
  const preferred = pool.filter((item) => item.rarity === relic.rarity);
  const equipment = chooseWithCombatBias(preferred.length ? preferred : pool, () => 0, random);
  if (!equipment) return undefined;
  const techniques = techniquePool(relic.realm, school);
  const count = getRelicAttunementCount(relic.realm);
  const attunements: EquipmentAttunement[] = [];
  while (techniques.length && attunements.length < count) {
    const technique = chooseWithCombatBias(
      techniques, (candidate) => bias?.techniques[candidate.name] ?? 0, random,
    );
    if (!technique) break;
    techniques.splice(techniques.indexOf(technique), 1);
    const masteries = Object.keys(technique.upgradeMasteries ?? {}).filter(
      (key) => getAttunementMastery(technique, key),
    );
    const mastery = chooseWithCombatBias(masteries, () => 0, random);
    if (mastery) attunements.push({ technique: technique.name, mastery });
  }
  if (!attunements.length) return undefined;
  return {
    name: equipment.name,
    stacks: 1,
    hiddenPotential: equipment.hiddenPotential,
    attunements,
  };
}
