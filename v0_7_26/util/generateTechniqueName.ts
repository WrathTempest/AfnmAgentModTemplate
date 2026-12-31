import { TechniqueElement, StoredStyle, StoredStance } from '../types';
import { techniqueMap } from '../data/techniques/techniques';
import { unknownTechnique } from '../data/techniques/none/unknownTechnique';
import { t, tr } from './translation';
import { generateName, WordPool } from './generateName';

const techniqueElementPools: Record<TechniqueElement, WordPool> = {
  weapon: {
    verbs: [tr('forge'), tr('craft'), tr('create'), tr('construct'), tr('build')],
    nouns: [
      tr('blade'),
      tr('sword'),
      tr('hammer'),
      tr('axe'),
      tr('mace'),
      tr('spear'),
      tr('staff'),
      tr('bow'),
    ],
    adjectives: [
      tr('sharp'),
      tr('blunt'),
      tr('heavy'),
      tr('light'),
      tr('balanced'),
      tr('shining'),
      tr('gleaming'),
      tr('glowing'),
    ],
  },
  blood: {
    verbs: [tr('bleed'), tr('drain'), tr('siphon'), tr('sap'), tr('exsanguinate')],
    nouns: [
      tr('vessel'),
      tr('vein'),
      tr('artery'),
      tr('heart'),
      tr('soul'),
      tr('essence'),
      tr('lifeblood'),
      tr('plasma'),
    ],
    adjectives: [
      tr('thirsty'),
      tr('hungry'),
      tr('sanguine'),
      tr('ravenous'),
      tr('voracious'),
      tr('red'),
      tr('scarlet'),
      tr('crimson'),
    ],
  },
  fist: {
    verbs: [tr('strike'), tr('punch'), tr('hit'), tr('smash'), tr('wallop')],
    nouns: [
      tr('fist'),
      tr('punch'),
      tr('strike'),
      tr('blow'),
      tr('knuckle'),
      tr('palm'),
      tr('elbow'),
      tr('kick'),
    ],
    adjectives: [
      tr('strong'),
      tr('powerful'),
      tr('fast'),
      tr('precise'),
      tr('skilled'),
      tr('flowing'),
      tr('brutal'),
    ],
  },
  celestial: {
    verbs: [tr('channel'), tr('invoke'), tr('summon'), tr('call'), tr('manifest')],
    nouns: [
      tr('star'),
      tr('moon'),
      tr('sun'),
      tr('planet'),
      tr('comet'),
      tr('asteroid'),
      tr('galaxy'),
      tr('nebula'),
    ],
    adjectives: [
      tr('divine'),
      tr('holy'),
      tr('unearthly'),
      tr('otherworldly'),
      tr('ethereal'),
      tr('heavenly'),
      tr('cosmic'),
      tr('blazing'),
    ],
  },
  cloud: {
    verbs: [tr('manipulate'), tr('control'), tr('direct'), tr('guide'), tr('steer')],
    nouns: [
      tr('cloud'),
      tr('mist'),
      tr('fog'),
      tr('vapour'),
      tr('smoke'),
      tr('steam'),
      tr('haze'),
      tr('storm'),
    ],
    adjectives: [
      tr('shocking'),
      tr('stormy'),
      tr('electric'),
      tr('charged'),
      tr('static'),
      tr('thunderous'),
      tr('lightning'),
      tr('windy'),
      tr('blasting'),
      tr('gale'),
    ],
  },
  blossom: {
    verbs: [tr('bloom'), tr('flower'), tr('blossom'), tr('flourish'), tr('bloom')],
    nouns: [
      tr('flower'),
      tr('petal'),
      tr('blossom'),
      tr('bloom'),
      tr('bud'),
      tr('rose'),
      tr('lily'),
      tr('orchid'),
    ],
    adjectives: [
      tr('beautiful'),
      tr('fragrant'),
      tr('delicate'),
      tr('resilient'),
      tr('vibrant'),
      tr('cutting'),
      tr('blooming'),
      tr('flourishing'),
    ],
  },
  none: {
    verbs: [tr('use'), tr('apply'), tr('utilise'), tr('employ'), tr('harness')],
    nouns: [
      tr('technique'),
      tr('ability'),
      tr('power'),
      tr('skill'),
      tr('move'),
      tr('manoeuvre'),
      tr('tactic'),
      tr('strategy'),
    ],
    adjectives: [
      tr('balanced'),
      tr('focused'),
      tr('measured'),
      tr('steady'),
      tr('versatile'),
    ],
  },
};

function buildCombinedWordPool(elements: Set<TechniqueElement>): WordPool {
  const combinedWordPool: WordPool = {
    verbs: [],
    nouns: [],
    adjectives: [],
  };

  for (const element of elements) {
    const elementPool = techniqueElementPools[element];
    combinedWordPool.verbs.push(...elementPool.verbs);
    combinedWordPool.nouns.push(...elementPool.nouns);
    combinedWordPool.adjectives.push(...elementPool.adjectives);
  }

  return combinedWordPool;
}

export function generateStyleName(style: StoredStyle): string {
  const techniques = (style.stances?.flatMap((stance) => stance.techniques) ?? []).map(
    (e) => techniqueMap[e] ?? unknownTechnique,
  );
  const elements = new Set<TechniqueElement>(
    techniques.flatMap((t) =>
      t.type === 'origin' || t.type === undefined
        ? []
        : Array.isArray(t.type)
          ? t.type
          : [t.type],
    ),
  );
  const names = techniques.map((tech) => t(tech.displayName ?? tech.name));

  return generateName(names, buildCombinedWordPool(elements), 'complex');
}

export function generateStanceName(stance: StoredStance): string {
  const techniques = stance.techniques.map((e) => techniqueMap[e] ?? unknownTechnique);
  const elements = new Set<TechniqueElement>(
    techniques.flatMap((t) =>
      t.type === 'origin' || t.type === undefined
        ? []
        : Array.isArray(t.type)
          ? t.type
          : [t.type],
    ),
  );
  const names = techniques.map((tech) => t(tech.displayName ?? tech.name));

  return generateName(names, buildCombinedWordPool(elements), 'simple');
}

export function isAutoNamedStance(stance: StoredStance): boolean {
  return (
    stance.autoName === true ||
    (stance.autoName === undefined && /^Stance \d+$/.test(stance.name))
  );
}

export function getStanceDisplayName(stance: StoredStance): string {
  if (!isAutoNamedStance(stance)) {
    return stance.name ? t(stance.name) : '';
  }

  return stance.techniques.some(Boolean) ? generateStanceName(stance) : t('Stance Name');
}
