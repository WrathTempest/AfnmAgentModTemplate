import { ShopCharacterInteraction } from '../../../../types/character';
import { EventStep } from '../../../../types';
import { formationToken } from '../../../items/tokens/formationToken';
import { formationBead } from '../../../items/combatConsumables/formationParts/formationBead';
import { formationBell } from '../../../items/combatConsumables/formationParts/formationBell';
import { formationBlade } from '../../../items/combatConsumables/formationParts/formationBlade';
import { formationPoison } from '../../../items/combatConsumables/formationParts/formationPoison';
import { formationResonantRing } from '../../../items/combatConsumables/formationParts/formationResonantRing';
import { formationShield } from '../../../items/combatConsumables/formationParts/formationShield';
import { formationTonic } from '../../../items/combatConsumables/formationParts/formationTonic';
import { formationWhetstone } from '../../../items/combatConsumables/formationParts/formationWhetstone';
import { formationSpindle } from '../../../items/combatConsumables/formationParts/formationSpindle';
import { formationWard } from '../../../items/combatConsumables/formationParts/formationWard';
import { formationKnot } from '../../../items/combatConsumables/formationParts/formationKnot';
import { formationPrism } from '../../../items/combatConsumables/formationParts/formationPrism';
import { formationTaproot } from '../../../items/combatConsumables/formationParts/formationTaproot';
import { formationLotus } from '../../../items/combatConsumables/formationParts/formationLotus';
import { blueprintMap } from '../../../items/blueprints/blueprints';
import { moHaolangName } from '../moHaolangFlags';
import { ancientFormationRoom } from '../../../house/ancientFormationRoom';
import { formationAnchorPCRecipe } from '../../../items/recipes/artefact/formationAnchorRecipe';
import { formationRecoveryEnchantsMap } from '../../../enchantment/moEnchants/formationRecovery';
import { enchantmentItems, enchantmentToItemName } from '../../../items/enchantment/enchantments';

const baseStock = {
  mundane: [],
  bodyForging: [],
  meridianOpening: [],
  qiCondensation: [],
  coreFormation: [],
  pillarCreation: [],
  lifeFlourishing: [],
  worldShaping: [],
  innerGenesis: [],
  soulAscension: [],
};

const introSteps: EventStep[] = [
  {
    kind: 'speech',
    character: moHaolangName,
    text: `"Tokens. Good. Those are how I know the work was actually done. Have a look at what I have."`,
  },
];

export const moHaolangTokenShop: ShopCharacterInteraction = {
  condition: '1',
  stock: baseStock,
  costMultiplier: 1,
  introSteps,
  exitSteps: [
    {
      kind: 'speech',
      character: moHaolangName,
      text: `"Bring tokens if you need more formation supplies."`,
    },
  ],
  tokenCurrency: {
    currencyItem: formationToken,
    tokenStock: [
      { item: { ...formationBlade, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationWhetstone, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationTonic, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationShield, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationBell, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationResonantRing, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationPoison, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationBead, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationSpindle, stacks: 99 }, tokenCost: 2 },
      { item: { ...formationWard, stacks: 99 }, tokenCost: 2 },
      { item: { ...formationKnot, stacks: 99 }, tokenCost: 1 },
      { item: { ...formationPrism, stacks: 99 }, tokenCost: 2 },
      { item: { ...formationTaproot, stacks: 99 }, tokenCost: 2 },
      { item: { ...formationLotus, stacks: 99 }, tokenCost: 2 },
      { item: { ...blueprintMap[ancientFormationRoom.name], stacks: 1 }, tokenCost: 12 },
      { item: { ...formationAnchorPCRecipe, stacks: 1 }, tokenCost: 19 },
      {
        item: {
          ...enchantmentItems.find(
            (e) =>
              e.name ===
              enchantmentToItemName(formationRecoveryEnchantsMap.coreFormation.incandescent),
          )!,
          stacks: 3,
        },
        tokenCost: 7,
      },
      {
        item: {
          ...enchantmentItems.find(
            (e) =>
              e.name ===
              enchantmentToItemName(formationRecoveryEnchantsMap.pillarCreation.incandescent),
          )!,
          stacks: 3,
        },
        tokenCost: 12,
      },
      {
        item: {
          ...enchantmentItems.find(
            (e) =>
              e.name ===
              enchantmentToItemName(formationRecoveryEnchantsMap.lifeFlourishing.incandescent),
          )!,
          stacks: 3,
        },
        tokenCost: 17,
      },
    ],
  },
};
