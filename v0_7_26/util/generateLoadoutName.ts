import { getEquippedFlames } from './equippedFlames';
import { generateName, WordPool } from './generateName';
import { t, tr } from './translation';
import type { AutoUseItem } from '../types/entity';

// Crafting action loadout word pool
const craftingActionWordPool: WordPool = {
  verbs: [
    tr('fuse'),
    tr('refine'),
    tr('stabilize'),
    tr('support'),
    tr('harmonize'),
    tr('cultivate'),
    tr('purify'),
    tr('temper'),
    tr('forge'),
    tr('imbue'),
    tr('infuse'),
    tr('transmute'),
    tr('resonate'),
    tr('blend'),
    tr('brew'),
  ],
  nouns: [
    tr('essence'),
    tr('energy', {}, 'loadoutNameNoun'),
    tr('core'),
    tr('foundation'),
    tr('alchemical'),
    tr('reagent'),
    tr('material'),
    tr('element'),
    tr('substance'),
    tr('compound'),
    tr('mixture'),
    tr('solution'),
  ],
  adjectives: [
    tr('profound'),
    tr('mystic'),
    tr('transcendent'),
    tr('ethereal'),
    tr('sublime'),
    tr('arcane'),
    tr('enigmatic'),
    tr('radiant'),
    tr('boundless'),
    tr('ineffable'),
    tr('perfect'),
  ],
};

export function generateCraftingLoadoutName(actions: string[]): string {
  return generateName(actions.map((e) => t(e)).sort(), craftingActionWordPool, 'simple');
}

// Equipment loadout word pool
const equipmentWordPool: WordPool = {
  verbs: [
    tr('fortify'),
    tr('enhance'),
    tr('empower'),
    tr('strengthen'),
    tr('bolster'),
    tr('augment'),
  ],
  nouns: [
    tr('regalia'),
    tr('vestment'),
    tr('armament'),
    tr('adornment'),
    tr('ensemble'),
    tr('garb'),
    tr('attire'),
    tr('raiment'),
  ],
  adjectives: [
    tr('exalted'),
    tr('supreme'),
    tr('illustrious'),
    tr('magnificent'),
    tr('resplendent'),
    tr('glorious'),
    tr('majestic'),
    tr('sovereign', {}, 'loadoutNameAdjective'),
  ],
};

export function generateEquipmentLoadoutName(equipment?: {
  clothing?: { name: string };
  talismans?: ({ name: string } | undefined)[];
  artefacts?: ({ name: string } | undefined)[];
  mount?: { name: string };
  cauldron?: { name: string };
  flame?: { name: string };
  supportFlame?: { name: string };
  extraFlames?: { name: string }[];
}): string {
  if (!equipment) {
    return t('Empty Loadout');
  }

  const itemNames: string[] = [];

  if (equipment.clothing) itemNames.push(t(equipment.clothing.name));
  (equipment.talismans ?? []).forEach((talisman) => talisman && itemNames.push(t(talisman.name)));
  (equipment.artefacts ?? []).forEach((a) => a && itemNames.push(t(a.name)));
  if (equipment.mount) itemNames.push(t(equipment.mount.name));
  if (equipment.cauldron) itemNames.push(t(equipment.cauldron.name));
  for (const flame of getEquippedFlames(equipment)) itemNames.push(t(flame.name));

  if (itemNames.length === 0) {
    return t('Empty Loadout');
  }

  return generateName(itemNames.sort(), equipmentWordPool, 'simple');
}

// Garden layout word pool
const gardenWordPool: WordPool = {
  verbs: [
    tr('cultivate'),
    tr('nurture'),
    tr('harvest'),
    tr('grow'),
    tr('tend'),
    tr('sow'),
    tr('plant'),
  ],
  nouns: [
    tr('garden'),
    tr('field'),
    tr('grove'),
    tr('meadow'),
    tr('plot'),
    tr('patch'),
    tr('farmland'),
    tr('terrace'),
    tr('orchard'),
    tr('plantation'),
  ],
  adjectives: [
    tr('bountiful'),
    tr('verdant'),
    tr('flourishing'),
    tr('abundant'),
    tr('fertile'),
    tr('lush'),
    tr('prosperous'),
    tr('thriving'),
  ],
};

export function generateGardenLayoutName(
  layout: {
    x: number;
    y: number;
    cropItemName?: string;
    device?: { name: string };
  }[],
): string {
  const itemNames: string[] = [];

  layout.forEach((tile) => {
    if (tile.cropItemName) itemNames.push(t(tile.cropItemName));
    if (tile.device) itemNames.push(t(tile.device.name));
  });

  // Use unique items only for name generation
  const uniqueNames = Array.from(new Set(itemNames));

  if (uniqueNames.length === 0) {
    return t('Empty Garden');
  }

  return generateName(uniqueNames.sort(), gardenWordPool, 'simple');
}

// Pillar layout word pool
const pillarWordPool: WordPool = {
  verbs: [
    tr('forge'),
    tr('construct'),
    tr('manifest'),
    tr('elevate'),
    tr('transcend'),
    tr('ascend'),
  ],
  nouns: [
    tr('foundation'),
    tr('pillar'),
    tr('monument'),
    tr('spire'),
    tr('obelisk'),
    tr('tower'),
    tr('citadel'),
    tr('beacon'),
    tr('edifice'),
  ],
  adjectives: [
    tr('eternal'),
    tr('supreme'),
    tr('celestial'),
    tr('radiant'),
    tr('unyielding'),
    tr('magnificent'),
    tr('sublime'),
    tr('transcendent'),
  ],
};

export function generatePillarLayoutName(shardNames: string[], stability: number): string {
  // Use unique shard names only for name generation
  const uniqueNames = Array.from(new Set(shardNames.map((name) => t(name))));

  if (uniqueNames.length === 0) {
    return t('Empty Pillar ({stability})', { stability });
  }

  const baseName = generateName(uniqueNames.sort(), pillarWordPool, 'simple');
  return `${baseName} (${stability})`;
}

// Soul shard delve layout word pool
const delveWordPool: WordPool = {
  verbs: [
    tr('channel'),
    tr('weave'),
    tr('draw'),
    tr('siphon'),
    tr('kindle'),
    tr('thread'),
    tr('gather'),
  ],
  nouns: [
    tr('lattice'),
    tr('confluence'),
    tr('wellspring'),
    tr('vein'),
    tr('current'),
    tr('circuit'),
    tr('weave'),
    tr('font'),
  ],
  adjectives: [
    tr('luminous'),
    tr('coiled'),
    tr('resonant'),
    tr('deepening'),
    tr('humming'),
    tr('drifting'),
    tr('starlit'),
  ],
};

export function generateDelveLayoutName(shardNames: string[]): string {
  // Use unique shard names only for name generation.
  const uniqueNames = Array.from(new Set(shardNames.map((name) => t(name))));

  if (uniqueNames.length === 0) {
    return t('Empty Lattice');
  }

  return generateName(uniqueNames.sort(), delveWordPool, 'simple');
}

// Formation puzzle layout word pool
const formationWordPool: WordPool = {
  verbs: [
    tr('array'),
    tr('anchor'),
    tr('bind'),
    tr('align'),
    tr('inscribe'),
    tr('trace'),
    tr('set'),
  ],
  nouns: [
    tr('formation'),
    tr('mandala'),
    tr('array'),
    tr('lattice'),
    tr('sigil'),
    tr('diagram'),
    tr('pattern'),
    tr('circuit'),
  ],
  adjectives: [
    tr('radiant'),
    tr('woven'),
    tr('balanced'),
    tr('converging'),
    tr('unbroken'),
    tr('nested'),
    tr('threaded'),
  ],
};

export function generateFormationLayoutName(nodeNames: string[]): string {
  // Use unique node names only for name generation.
  const uniqueNames = Array.from(new Set(nodeNames.map((name) => t(name))));

  if (uniqueNames.length === 0) {
    return t('Empty Formation');
  }

  return generateName(uniqueNames.sort(), formationWordPool, 'simple');
}

const autoUseWordPool: WordPool = {
  verbs: [tr('consume'), tr('activate'), tr('invoke'), tr('imbibe'), tr('absorb'), tr('prepare')],
  nouns: [tr('reserves'), tr('supply'), tr('provision'), tr('stores'), tr('arsenal'), tr('cache')],
  adjectives: [
    tr('tactical'),
    tr('prepared'),
    tr('ready'),
    tr('stocked'),
    tr('balanced'),
    tr('versatile'),
  ],
};

export function generateAutoUseLoadoutName(slots: AutoUseItem[]): string {
  const itemNames = slots.filter((s) => s.item).map((s) => t(s.item!));
  if (itemNames.length === 0) return t('Empty Loadout');
  return generateName(itemNames.sort(), autoUseWordPool, 'simple');
}
