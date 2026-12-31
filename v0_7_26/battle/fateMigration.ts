import type { BattleArt } from '../types/battleArt';

const replacements: Readonly<Record<string, string>> = {
  'Counted Sentence': 'Tormenting Omen',
  'Loom Needle': 'Hex Needle',
  'Woven Reckoning': 'Spreading Misfortune',
  'Entangled Fates': 'Dire Omen',
  'Tipping Scales': 'Fate Stitch',
  'Misfortune Pact': 'Scapegoat',
  'Sever Fortune': 'Borrowed Life',
  'Equal Measure': 'Borrowed Life',
};
const oldResources = new Set(['Foretold Debt', 'Doom Weave', 'Karmic Weight']);

export function migratedFateArtName(name: string): string {
  return replacements[name] ?? name;
}

/** Keep saved deployment identifiers stable when a technique's displayed identity changes. */
export function battleArtRosterName(art: BattleArt): string {
  return Object.entries(replacements).find(([, name]) => name === art.name)?.[0] ?? art.name;
}

/** Replace the retired enemy-resource Fate definitions without changing other captured arts. */
export function migrateFateArt(
  art: BattleArt,
  arts: Readonly<Record<string, BattleArt>>,
): BattleArt {
  if (art.school !== 'fate') return art;
  const legacy =
    replacements[art.name] ||
    art.costs?.some((cost) => oldResources.has(cost.resource)) ||
    art.effects.some(
      (effect) => effect.kind === 'createBuff' && oldResources.has(effect.buff.name),
    );
  return legacy ? (arts[replacements[art.name] ?? art.name] ?? art) : art;
}
