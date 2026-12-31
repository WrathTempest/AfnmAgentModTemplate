import type { Buff, ClothingItem, Realm } from '../../../types';
import { realms } from '../../../types/realm';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import icon from '../../../assets/item/clothing/reversalPlate.png';

const makeReversal = (boost: number): Buff => ({
  name: 'Reversal Plate',
  icon,
  canStack: false,
  stacks: 1,
  condition: { kind: 'condition', condition: 'temphp > 0' },
  removeOnConditionFailed: false,
  statsTooltip:
    'While you have <name>Temporary Health</name>:<br/>Barrier Effectiveness: {barrierMitigation}<br/>Damage Resistance: {dr}',
  stats: {
    barrierMitigation: {
      value: boost,
      stat: undefined,
      cantUpgrade: true,
      upgradeKey: 'reversalBarrier',
    },
    dr: { value: boost, stat: undefined, cantUpgrade: true, upgradeKey: 'reversalDr' },
  },
});

const makePlate = (name: string, realm: Realm, boost: number): ClothingItem => ({
  kind: 'clothing',
  name,
  description:
    'Two layers of bronze plate overlap across your chest, their curved edges facing in opposite directions. Fine channels connect the outer plates to jade nodes against the padded lining, where a steady warmth spreads beneath your hand.',
  icon,
  stacks: 1,
  realm,
  rarity: 'incandescent',
  hiddenPotential: realms.indexOf(realm) * 2,
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade(
      'reversalBarrier',
      'Barrier Effectiveness while you have Temporary Health',
    ),
    inscription: harmonyStatUpgrade(
      'reversalDr',
      'Damage Resistance while you have Temporary Health',
    ),
  },
  charisma: getClothingCharisma(realm, 0.9),
  stats: { defense: getClothingDefense(realm, 2) },
  buffs: [{ buff: makeReversal(boost), buffStacks: { value: 1, stat: undefined } }],
});

export const reversalPlate = makePlate('Reversal Plate', 'coreFormation', 10);
export const reversalPlateV = makePlate('Reversal Plate (V)', 'pillarCreation', 13);
export const reversalPlateVI = makePlate('Reversal Plate (VI)', 'lifeFlourishing', 16);
export const reversalPlates = [reversalPlate, reversalPlateV, reversalPlateVI];
