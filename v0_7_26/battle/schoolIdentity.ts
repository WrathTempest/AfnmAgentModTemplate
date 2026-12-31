import { battleArtwork } from '../data/vfx/battleArtwork';
import { getBattleArtResource } from './targetting';
import { foreboding } from '../data/battleArts/fate/doom/foreboding';
import { malice } from '../data/battleArts/fate/affliction/malice';
import { fateThreads } from '../data/battleArts/fate/substitution/fateThreads';
import { facetEchoes } from '../data/battleArts/illusion/facetEchoes/facetEchoes';
import { veilFolds } from '../data/battleArts/illusion/veilFolds/veilFolds';
import { resonantPrism } from '../data/battleArts/illusion/resonantPrism/resonantPrism';
import { ruptureScript } from '../data/battleArts/enlightenment/ruptureScript/ruptureScript';
import { shelterScript } from '../data/battleArts/enlightenment/shelterScript/shelterScript';
import { empowermentScript } from '../data/battleArts/enlightenment/empowermentScript/empowermentScript';
import { edgeDirectives } from '../data/battleArts/weapon/edgeDirectives/edgeDirectives';
import { puppetWrits } from '../data/battleArts/weapon/puppetWrits/puppetWrits';
import { solarCrown } from '../data/battleArts/celestial/solarCrown/solarCrown';
import { lunarShroud } from '../data/battleArts/celestial/lunarShroud/lunarShroud';
import { bloomSap } from '../data/battleArts/blossom/bloomSap/bloomSap';
import { graveMulch } from '../data/battleArts/blossom/graveMulch/graveMulch';
import { vitalReserve } from '../data/battleArts/blood/vitalReserve/vitalReserve';
import { crimsonBurden } from '../data/battleArts/blood/crimsonBurden/crimsonBurden';
import { warCadence } from '../data/battleArts/fist/warCadence/warCadence';
import { goldenMarrow } from '../data/battleArts/fist/goldenMarrow/goldenMarrow';
import type { BattleUnit } from '../types/battle';
import type { BattleSchool } from '../types/battleArt';
import type { VfxIdentity, VfxIdentityLayer, VfxSprite } from '../types/vfx';
import { battleFistIdentity } from '../data/vfx/identities/battle-fist';
import { bloodIdentity } from '../data/vfx/identities/blood';
import { battleCrimsonBurdenIdentity } from '../data/vfx/identities/battle-crimson-burden';
import { blossomIdentity } from '../data/vfx/identities/blossom';
import { sunIdentity } from '../data/vfx/identities/sun';
import { moonIdentity } from '../data/vfx/identities/moon';
import { weaponIdentity } from '../data/vfx/identities/weapon';
import empoweringScroll from '../assets/vfx/battle/enlightenment/identity/enlightenment-enhancer.png';
import { illusionIdentity } from '../data/vfx/identities/illusion';
import { fateIdentity } from '../data/vfx/identities/fate';
import fistSeals from '../assets/vfx/battle/fist/identity/fist-enhancer.png';
import fungalGrowth from '../assets/vfx/battle/blossom/identity/blossom-striker.png';
import spores from '../assets/vfx/battle/blossom/materials/blossom-spores.png';
import steelFrame from '../assets/vfx/battle/weapon/identity/weapon-enhancer.png';
import fateKnot from '../assets/vfx/battle/fate/identity/fate-controller.png';

function sprite(name: string, image: string): VfxSprite {
  return { name, image, kind: 'aura', columns: 1, rows: 1, frames: 1 };
}

function aura(
  material: VfxSprite,
  x: number,
  y: number,
  width: number,
  height: number,
  layer: 'back' | 'front' = 'back',
): VfxIdentityLayer {
  return {
    sprite: material,
    layer,
    x,
    y,
    width,
    height,
    alpha: 0.9,
    sway: 0.035,
    drift: 2,
  };
}

const fistSealSprite = sprite('battle-fist-seals', fistSeals);
const fungalSprite = sprite('battle-fungal-growth', fungalGrowth);
const sporeSprite = sprite('battle-spores', spores);
const steelSprite = sprite('battle-steel-frame', steelFrame);
const shelterSprite = sprite('battle-shelter-seal', battleArtwork.shelterSeal);
const veilSprite = sprite('battle-illusion-veil', battleArtwork.illusionVeil);
const knotSprite = sprite('battle-fate-knot', fateKnot);
const weaveSprite = sprite('battle-fate-weave', battleArtwork.fateWeave);

/** Paths follow the equipped Martial's resource, including paths with the same combat role. */
const schoolPaths: Partial<Record<BattleSchool, Readonly<Record<string, VfxIdentity>>>> = {
  fist: {
    [warCadence.name]: battleFistIdentity,
    [goldenMarrow.name]: {
      name: 'golden-marrow',
      outline: battleFistIdentity.outline,
      layers: [
        aura(fistSealSprite, -29, -52, 25, 72),
        aura(fistSealSprite, 29, -46, 19, 54, 'front'),
      ],
    },
  },
  blood: {
    [vitalReserve.name]: bloodIdentity,
    [crimsonBurden.name]: battleCrimsonBurdenIdentity,
  },
  blossom: {
    [bloomSap.name]: blossomIdentity,
    [graveMulch.name]: {
      name: 'grave-mulch',
      layers: [aura(fungalSprite, 0, -37, 73, 89)],
      particles: {
        sprites: [sporeSprite],
        count: 9,
        width: 34,
        height: 85,
        speed: 0.17,
        size: 8,
        alpha: 0.75,
      },
    },
  },
  celestial: {
    [solarCrown.name]: { ...sunIdentity, outline: undefined },
    [lunarShroud.name]: { ...moonIdentity, outline: undefined },
  },
  weapon: {
    [edgeDirectives.name]: weaponIdentity,
    [puppetWrits.name]: {
      name: 'puppet-writs',
      layers: [aura(steelSprite, 0, -49, 77, 83)],
    },
  },
  enlightenment: {
    [ruptureScript.name]: {
      name: 'cinnabar-calligraphy',
      outline: { colour: '#e8b45c', thickness: 1, alpha: 0.3 },
      layers: [
        {
          ...aura(sprite('cinnabar-seals', battleArtwork.offensiveSeals), 0, -53, 65, 82),
          alpha: 0.66,
          sway: 0.06,
          drift: 1.2,
        },
      ],
    },
    [shelterScript.name]: {
      name: 'jade-scripture',
      outline: { colour: '#9ce6c5', thickness: 1, alpha: 0.3 },
      layers: [
        { ...aura(shelterSprite, -27, -40, 39, 49, 'front'), alpha: 0.8, sway: 0.06, drift: 3 },
      ],
    },
    [empowermentScript.name]: {
      name: 'golden-calligraphy',
      outline: { colour: '#ffe3a0', thickness: 1, alpha: 0.3 },
      layers: [
        {
          ...aura(sprite('golden-scripture', empoweringScroll), 28, -57, 20, 63),
          alpha: 0.78,
          sway: 0.12,
          drift: 3,
        },
        {
          ...aura(sprite('golden-scripture', empoweringScroll), -22, -38, 13, 39, 'front'),
          alpha: 0.5,
          phase: Math.PI,
          drift: 2,
        },
      ],
    },
  },
  illusion: {
    [facetEchoes.name]: illusionIdentity,
    [resonantPrism.name]: {
      name: 'resonant-prism',
      layers: [aura(veilSprite, 0, -105, 52, 58, 'front')],
    },
    [veilFolds.name]: {
      name: 'veil-folds',
      layers: [
        { ...aura(veilSprite, -21, -47, 65, 110), alpha: 0.68 },
        { ...aura(veilSprite, 21, -44, 48, 88), phase: Math.PI, alpha: 0.35 },
      ],
    },
  },
  fate: {
    [foreboding.name]: {
      ...fateIdentity,
      name: 'foreboding',
      layers: [aura(knotSprite, 0, -157, 45, 52, 'front')],
    },
    [malice.name]: {
      ...fateIdentity,
      name: 'malice',
      layers: [aura(weaveSprite, 0, -44, 82, 94)],
    },
    [fateThreads.name]: { ...fateIdentity, name: 'fate-threads' },
  },
};

/** Creations have their own artwork rather than inheriting a cultivator's path ornaments. */
export function battleSchoolIdentity(
  unit: Pick<BattleUnit, 'definition' | 'ownerId'>,
): VfxIdentity | undefined {
  if (unit.ownerId !== undefined) return;
  const martial = unit.definition.arts.martial;
  // Cloud mantles are drawn procedurally from each cultivator's current stacks.
  if (martial.school === 'none' || martial.school === 'cloud') return;
  const resource = getBattleArtResource(martial);
  const path = resource && schoolPaths[martial.school]?.[resource];
  return path || martial.vfx?.find((definition) => definition.identity)?.identity;
}
