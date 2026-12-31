import type { VfxSprite } from '../../../../../types/vfx';
import type { WorldSceneParticipant } from '../../../../../types/worldScene';
import type { WorldSpriteImage } from '../../../../../types/worldSceneAnimation';
import { boostPillMap } from '../../../../items/pills/combatPills/boostPill';
import { mireveilDoe } from '../../../../monsters/lifeFlourishing/mireveilDoe';
import { yaoyu } from '../../../../monsters/meridianOpening/yaoyu';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { emberFan } from '../../../../vfx/materials/ember-fan';
import { jadeConduit } from '../../../../vfx/materials/jade-conduit';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { originSpindle } from '../../../../vfx/materials/origin-spindle';
import { qiBolt } from '../../../../vfx/materials/qi-bolt';
import { qiLance } from '../../../../vfx/materials/qi-lance';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { soulConduit } from '../../../../vfx/materials/soul-conduit';
import { starPrism } from '../../../../vfx/materials/star-prism';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { propheticLeech } from '../../../forms/tier3/fateConduit/propheticLeech';
import { equipment } from './equipment';
import { props } from './props';

/** Resolve artwork on demand so item, life form and VFX modules may register in either order. */
const effects: Record<string, () => VfxSprite> = {
  'combat-bolt': () => qiBolt,
  'combat-geyser': () => monsoonGeyser,
  'combat-gold': () => goldburstSprite,
  'combat-qi': () => qiAttackSprite,
  'combat-rake': () => clawRakeSprite,
  'combat-seal': () => formationSupportSprite,
  'combat-shards': () => prismHitSprite,
  'combat-steel': () => steelSprite,
  'combat-thorns': () => rootRampart,
  'combat-thunder': () => lightningSprite,
  'prop-cinder': () => cinderHitSprite,
  'prop-collapse': () => gravityPinchSprite,
  'prop-frost': () => frostSprite,
  'prop-jadeInscription': () => inscriptionSprite,
  'prop-jadeStrike': () => jadeStrikeSprite,
  'prop-mirrorEcho': () => mirrorSprite,
  'prop-petals': () => petalsSprite,
  'prop-silkKnot': () => silkKnotSprite,
  'prop-silkSever': () => silkSeverSprite,
  'prop-stepWind': () => windSprite,
  'prop-storm': () => stormburstSprite,
  'prop-support': () => supportQiSprite,
  'prop-ward': () => supportCloudSprite,
  'prop-jadeStream': () => jadeConduit,
  'prop-inkStream': () => originSpindle,
  'prop-coldStream': () => qiLance,
  'prop-hotStream': () => emberFan,
  'prop-spiritStream': () => soulConduit,
  'prop-goldStream': () => starPrism,
  'prop-silkWard': () => silkWardSprite,
};

// Impact widths measure the visible stroke. These bounds enclose all pixels
// above alpha 4 across every frame, in source pixels relative to one cell.
// Stream lengths, in contrast, include the transparent ends of the beam.
const sceneFrames = new Map<VfxSprite, VfxSprite['content']>([
  [qiBolt, { x: 20, y: 243, width: 505, height: 211 }],
  [monsoonGeyser, { x: 90, y: 40, width: 149, height: 231 }],
  [goldburstSprite, { x: 32, y: 48, width: 285, height: 255 }],
  [qiAttackSprite, { x: 37, y: 45, width: 244, height: 227 }],
  [clawRakeSprite, { x: 37, y: 55, width: 205, height: 219 }],
  [formationSupportSprite, { x: 43, y: 36, width: 245, height: 239 }],
  [prismHitSprite, { x: 33, y: 32, width: 213, height: 223 }],
  [steelSprite, { x: 44, y: 31, width: 354, height: 244 }],
  [rootRampart, { x: 91, y: 83, width: 139, height: 208 }],
  [lightningSprite, { x: 51, y: 49, width: 163, height: 190 }],
  [originSpindle, undefined],
  [qiLance, undefined],
  [emberFan, undefined],
  [soulConduit, undefined],
  [starPrism, undefined],
]);

export function sceneEffectFrame(sheet: VfxSprite) {
  return sceneFrames.has(sheet) ? sceneFrames.get(sheet) : sheet.content;
}

export function illustrationEffect(name: string) {
  const sheet = effects[name]?.();
  if (!sheet) throw Error('Missing scene effect ' + name);
  return sheet;
}

/** Width divided by height of the authored, trimmed silhouettes. This is layout
 * information. The underlying image is always read from game data. */
const proportions: Record<string, number> = {
  skiff: 144 / 72,
  herb: 103 / 144,
  remedy: 116 / 144,
  box: 144 / 127,
  blossom: 132 / 144,
  jadeScript: 55 / 144,
  incense: 122 / 144,
  jadeTexts: 96 / 144,
  angularSeal: 93 / 144,
  prism: 141 / 144,
  facet: 111 / 144,
  jadeBook: 133 / 144,
  fateCord: 144 / 22,
  fateNeedle: 144 / 87,
  fateKnot: 88 / 144,
  fateWard: 144 / 132,
  hammer: 139 / 144,
  parcel: 133 / 144,
  scroll: 144 / 143,
  basket: 144 / 121,
  ingot: 144 / 133,
  lantern: 78 / 144,
  seal: 139 / 144,
  tally: 81 / 144,
  disc: 142 / 144,
  manual: 137 / 144,
  book: 144 / 121,
  paper: 144 / 108,
  brush: 134 / 144,
  jar: 101 / 144,
  mirror: 144 / 140,
  lens: 119 / 144,
  vial: 120 / 144,
  gourd: 109 / 144,
  lid: 132 / 144,
  cauldron: 144 / 140,
  pill: 143 / 144,
  bottle: 120 / 144,
  bowl: 144 / 84,
  cup: 137 / 144,
  dew: 117 / 144,
  egg: 119 / 144,
  coolPill: 143 / 144,
  pearl: 124 / 144,
  gem: 130 / 144,
  amber: 126 / 144,
  ruby: 132 / 144,
  jade: 136 / 144,
  ore: 142 / 144,
  amethyst: 111 / 144,
  iceShard: 140 / 144,
  stone: 132 / 144,
  arrow: 144 / 142,
  sword: 144 / 143,
  needle: 125 / 144,
  bell: 130 / 144,
  fan: 144 / 100,
  mask: 120 / 144,
  flute: 143 / 144,
  fork: 120 / 144,
  chain: 144 / 109,
  coil: 144 / 101,
  spool: 144 / 139,
  knot: 144 / 139,
  tornSeam: 29 / 144,
  swordTrail: 144 / 28,
  collar: 144 / 137,
  sealGate: 144 / 142,
  openPool: 142 / 144,
  firePool: 144 / 143,
  ledge: 144 / 132,
  cracks: 144 / 136,
  'life-sword-ember': 224 / 69,
  'life-sword-tide': 224 / 64,
  'life-sword-frost': 224 / 66,
  'life-sword-bloom': 224 / 52,
  'life-sword-azure': 224 / 84,
  'life-sword-sun': 224 / 67,
  smoke: 192 / 85,
  'life-beast': 183 / 224,
  'life-fish': 220 / 224,
  'life-grazer': 199 / 224,
  'life-river-spirit': 217 / 224,
  'life-sword-cleaver': 224 / 79,
  'life-sword-jade': 224 / 66,
  'life-sword-starflash': 224 / 76,
  'life-sword-voidflash': 224 / 74,
  'life-kongyu': 213 / 224,
  'life-beast-hit': 166 / 192,
  'life-beast-offensive': 159 / 192,
  'life-fish-hit': 187 / 192,
  'life-fish-offensive': 192 / 155,
  'life-grazer-hit': 192 / 185,
  'life-grazer-offensive': 187 / 192,
  'life-kongyu-hit': 192 / 179,
  'life-kongyu-offensive': 180 / 192,
  'life-river-spirit-defensive': 173 / 192,
  'life-river-spirit-hit': 178 / 192,
  'life-river-spirit-offensive': 192 / 191,
  'combat-bolt': 704 / 296,
  'combat-geyser': 684 / 1056,
  'combat-gold': 1056 / 942,
  'combat-qi': 1056 / 984,
  'combat-rake': 990 / 1056,
  'combat-seal': 1056 / 1032,
  'combat-shards': 1008 / 1056,
  'combat-steel': 1056 / 726,
  'combat-thorns': 708 / 1056,
  'combat-thunder': 906 / 1056,
};

export const aspectRatio = (name: string) => proportions[name] ?? 1;

export function illustrationSprite(name: string, owner: WorldSceneParticipant): WorldSpriteImage {
  if (name === 'coolPill') return boostPillMap.cloud.bodyForging.icon;
  const tools: Record<string, (person: WorldSceneParticipant) => WorldSpriteImage> = equipment;
  if (Object.hasOwn(tools, name)) return tools[name](owner);
  const art: Record<string, string> = props;
  if (!Object.hasOwn(art, name)) throw Error('Missing scene prop ' + name);
  return art[name];
}

const creatures: Record<string, () => string> = {
  beast: () => jaderendStalker.image,
  fish: () => yaoyu.image,
  grazer: () => mireveilDoe.image,
  'river-spirit': () => propheticLeech.image,
  'beast-hit': () => jaderendStalker.hitImage?.image ?? jaderendStalker.image,
  'beast-offensive': () => jaderendStalker.offensiveImage?.image ?? jaderendStalker.image,
  'fish-hit': () => yaoyu.hitImage?.image ?? yaoyu.image,
  'fish-offensive': () => yaoyu.offensiveImage?.image ?? yaoyu.image,
  'grazer-hit': () => mireveilDoe.hitImage?.image ?? mireveilDoe.image,
  'grazer-offensive': () => mireveilDoe.offensiveImage?.image ?? mireveilDoe.image,
  'river-spirit-defensive': () => propheticLeech.defensiveImage?.image ?? propheticLeech.image,
  'river-spirit-hit': () => propheticLeech.hitImage?.image ?? propheticLeech.image,
  'river-spirit-offensive': () => propheticLeech.offensiveImage?.image ?? propheticLeech.image,
};

export function creatureImage(name: string) {
  const image = creatures[name]?.();
  if (!image) throw Error('Missing scene creature ' + name);
  return image;
}

/** Decode the shared scene palette before the first visible frame. */
export function illustrationImages() {
  return [
    ...Object.values(props),
    ...Object.values(effects).map((effect) => effect().image),
    ...Object.values(creatures).map((creature) => creature()),
    boostPillMap.cloud.bodyForging.icon,
  ];
}
