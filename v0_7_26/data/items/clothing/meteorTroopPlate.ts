import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/meteorTroopPlate.png';

export const meteorTroopPlate: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.7),
  stats: {
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.1),
    defense: getClothingDefense('pillarCreation', 1.5),
    healingBoost: 5,
    barrierBoost: 5,
  },
  name: 'Meteor Troop Plate',
  description:
    'The striking plating worn only by the elite troop directly under the emperor Lu Bu Lin. An extremely stringent group that was shrouded in a deliberate air of mystery. Chosen only from the most trusted and powerful members of the court, each member of the troop understood that joining the force meant casting away your identity. The horrors of the acts they carried out have been lost to history, as every last member vanished with the emperor on his ascension.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const meteorTroopPlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.15),
    defense: getClothingDefense('pillarCreation', 1.9),
    healingBoost: 9,
    barrierBoost: 9,
  },
  name: 'Meteor Troop Plate+',
  description:
    'The striking plating worn only by the elite troop directly under the emperor Lu Bu Lin. An extremely stringent group that was shrouded in a deliberate air of mystery. Chosen only from the most trusted and powerful members of the court, each member of the troop understood that joining the force meant casting away your identity. The horrors of the acts they carried out have been lost to history, as every last member vanished with the emperor on his ascension.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const meteorTroopPlateS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Late') * 0.2),
    defense: getClothingDefense('pillarCreation', 2.3),
    healingBoost: 14,
    barrierBoost: 14,
  },
  name: 'Meteor Troop Plate S',
  description:
    'The striking plating worn only by the elite troop directly under the emperor Lu Bu Lin. An extremely stringent group that was shrouded in a deliberate air of mystery. Chosen only from the most trusted and powerful members of the court, each member of the troop understood that joining the force meant casting away your identity. The horrors of the acts they carried out have been lost to history, as every last member vanished with the emperor on his ascension.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    alchemical: harmonyStatUpgrade('stats_healingBoost', 'Healing Boost'),
    inscription: harmonyStatUpgrade('stats_barrierBoost', 'Barrier Boost'),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const meteorTroopPlates = [meteorTroopPlate, meteorTroopPlatePlus, meteorTroopPlateS];
