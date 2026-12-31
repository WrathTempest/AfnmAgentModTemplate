import type { MiscItem, RelicEquipmentSlot } from '../../../types/item';
import { itemKindToName, relicEquipmentSlots } from '../../../types/item';
import { elementToName, techniqueElements, type TechniqueElement } from '../../../types/element';
import { realms, realmToTier, type Realm } from '../../../types/realm';
import { t, tr } from '../../../util/translation';
import clothingBlood from '../../../assets/item/relic/clothing/blood.png';
import clothingBlossom from '../../../assets/item/relic/clothing/blossom.png';
import clothingFist from '../../../assets/item/relic/clothing/fist.png';
import clothingCloud from '../../../assets/item/relic/clothing/cloud.png';
import clothingWeapon from '../../../assets/item/relic/clothing/weapon.png';
import clothingCelestial from '../../../assets/item/relic/clothing/celestial.png';
import clothingNone from '../../../assets/item/relic/clothing/none.png';
import talismanBlood from '../../../assets/item/relic/talisman/blood.png';
import talismanBlossom from '../../../assets/item/relic/talisman/blossom.png';
import talismanFist from '../../../assets/item/relic/talisman/fist.png';
import talismanCloud from '../../../assets/item/relic/talisman/cloud.png';
import talismanWeapon from '../../../assets/item/relic/talisman/weapon.png';
import talismanCelestial from '../../../assets/item/relic/talisman/celestial.png';
import talismanNone from '../../../assets/item/relic/talisman/none.png';
import artefactBlood from '../../../assets/item/relic/artefact/blood.png';
import artefactBlossom from '../../../assets/item/relic/artefact/blossom.png';
import artefactFist from '../../../assets/item/relic/artefact/fist.png';
import artefactCloud from '../../../assets/item/relic/artefact/cloud.png';
import artefactWeapon from '../../../assets/item/relic/artefact/weapon.png';
import artefactCelestial from '../../../assets/item/relic/artefact/celestial.png';
import artefactNone from '../../../assets/item/relic/artefact/none.png';

import type { SchoolBiasedDropTable } from '../../../types/event';

const relicIcons: Record<RelicEquipmentSlot, Record<TechniqueElement, string>> = {
  clothing: {
    blood: clothingBlood,
    blossom: clothingBlossom,
    fist: clothingFist,
    cloud: clothingCloud,
    weapon: clothingWeapon,
    celestial: clothingCelestial,
    none: clothingNone,
  },
  talisman: {
    blood: talismanBlood,
    blossom: talismanBlossom,
    fist: talismanFist,
    cloud: talismanCloud,
    weapon: talismanWeapon,
    celestial: talismanCelestial,
    none: talismanNone,
  },
  artefact: {
    blood: artefactBlood,
    blossom: artefactBlossom,
    fist: artefactFist,
    cloud: artefactCloud,
    weapon: artefactWeapon,
    celestial: artefactCelestial,
    none: artefactNone,
  },
};

export const trialRelicName = (
  school: TechniqueElement,
  realm: Realm,
  slot: RelicEquipmentSlot,
): string => `${elementToName[school]} ${itemKindToName[slot]} Relic (${realmToTier[realm]})`;

export const trialRelics: MiscItem[] = realms
  .filter((realm) => realms.indexOf(realm) >= realms.indexOf('coreFormation'))
  .flatMap((realm) =>
    techniqueElements.flatMap((school) =>
      relicEquipmentSlots.map((slot): MiscItem => ({
        kind: 'misc',
        name: trialRelicName(school, realm, slot),
        displayName: tr('{school} {slot} Relic ({tier})', {
          school: t(elementToName[school], {}, 'element'),
          slot: t(itemKindToName[slot], {}, 'itemKind'),
          tier: realmToTier[realm],
        }),
        description:
          'Overlapping bronze plates enclose an opaque core. Small coloured inlays sit between the worn edges of the metal.',
        icon: relicIcons[slot][school],
        realm,
        rarity: 'incandescent',
        stacks: 1,
        relic: { school, slot },
      })),
    ),
  );

export const coreFormationRelicDropTable: SchoolBiasedDropTable = Object.fromEntries(
  techniqueElements.map((school) => [
    school,
    trialRelics
      .filter((item) => item.realm === 'coreFormation' && item.relic?.school === school)
      .map((item) => ({ item: { name: item.name }, amount: '1' })),
  ]),
);

export const pillarCreationRelicDropTable: SchoolBiasedDropTable = Object.fromEntries(
  techniqueElements.map((school) => [
    school,
    trialRelics
      .filter((item) => item.realm === 'pillarCreation' && item.relic?.school === school)
      .map((item) => ({ item: { name: item.name }, amount: '1' })),
  ]),
);

export const lifeFlourishingRelicDropTable: SchoolBiasedDropTable = Object.fromEntries(
  techniqueElements.map((school) => [
    school,
    trialRelics
      .filter((item) => item.realm === 'lifeFlourishing' && item.relic?.school === school)
      .map((item) => ({ item: { name: item.name }, amount: '1' })),
  ]),
);
