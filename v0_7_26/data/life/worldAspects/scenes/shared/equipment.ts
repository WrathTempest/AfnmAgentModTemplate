import { props } from './props';
import { sceneRandom } from '../../../../../util/worldSceneAnimation';
import type { WorldSpriteImage } from '../../../../../types/worldSceneAnimation';
import type { Item } from '../../../../../types/item';
import type { WorldSceneParticipant } from '../../../../../types/worldScene';
import { bladeOfFirstMountain } from '../../../../items/artefacts/bladeOfFirstMountain';
import { breakerMallet } from '../../../../items/artefacts/breakerMallet';
import { refinedDaggerVI } from '../../../../items/artefacts/decayedDagger';
import { jadeBloomtongueV } from '../../../../items/artefacts/jadeBloomtongue';
import { morphicBlade } from '../../../../items/artefacts/morphicBlade';
import { nineMountainHammer } from '../../../../items/artefacts/nineMountainHammer';
import { remnantSaber } from '../../../../items/artefacts/remnantSaber';
import { shatterstrike } from '../../../../items/artefacts/shatterstrike';
import { thousandYearBlade } from '../../../../items/artefacts/thousandYearBlade';
import { anchoringTripod } from '../../../../items/battleTreasures/anchoringTripod';
import { siegebreakerHammer } from '../../../../items/battleTreasures/siegebreakerHammer';
import { siegefireHammer } from '../../../../items/battleTreasures/siegefireHammer';
import { convergingJadeCauldron } from '../../../../items/cauldron/convergingJadeCauldron';
import { pressureForgeCauldron } from '../../../../items/cauldron/pressureForgeCauldron';
import { stellarFurnace } from '../../../../items/cauldron/stellarFurnace';
import { tidalHarvestCauldronIII } from '../../../../items/cauldron/tidalHarvestCauldron';
import { condensedQiElixirMap } from '../../../../items/elixir/condensedQiElixir';
import { artefactBlankMap } from '../../../../items/material/artefactBlank';
import { deepCopper } from '../../../../items/material/copper';
import {
  distillationVialIII,
  distillationVialV,
} from '../../../../items/material/distillationVial';
import { furyDistillation } from '../../../../items/material/distillations';
import { bloodIron, coldIron } from '../../../../items/material/iron';
import { netherJade } from '../../../../items/material/jade';
import { jiankangDistillation } from '../../../../items/material/jiankang';
import { moonmeldDistillation } from '../../../../items/material/moonmeldDistillation';
import { orichalcumIngot } from '../../../../items/material/orichalcumIngot';
import { resonatingSilver } from '../../../../items/material/resonatingSilver';
import { shadowedViridium } from '../../../../items/material/shadowedViridium';
import { lesserShuiBlossom } from '../../../../items/material/shuiBlossom';
import { ninefoldPhoenixBloom } from '../../../../items/material/taiKongHerbs';
import { trueflameOrchid } from '../../../../items/material/trueflameOrchid';
import { voidLotus } from '../../../../items/material/voidLotus';
import { lesserYuheHerb } from '../../../../items/material/yuheHerb';
import { zongshiIngot } from '../../../../items/material/zongshiIngot';
import { exaltedMountainCleaver } from '../../../../items/mount/exaltedMountainCleaver';
import { starflash } from '../../../../items/mount/starflash';
import { transportSwordMap } from '../../../../items/mount/transportSword';
import { voidflash } from '../../../../items/mount/voidflash';
import { boostPillMap } from '../../../../items/pills/combatPills/boostPill';
import { copperedgePillMap } from '../../../../items/pills/combatPills/copperedgePill';
import { healingPillMap } from '../../../../items/pills/combatPills/healingPill';
import { jadeBodyPillMap } from '../../../../items/pills/combatPills/jadeBodyPill';
import { shiningPill } from '../../../../items/pills/consumablePills/shiningPill';

type Wearer = Pick<WorldSceneParticipant, 'seed' | 'state'>;

/** Stable choices follow a traveller between scenes, including after a handoff. */
export function variation<T>(seed: number, choices: readonly T[], offset = 0): T {
  const fraction = sceneRandom(seed);
  return choices[(Math.floor(fraction * choices.length) + offset) % choices.length];
}

// Resolve items when the scene starts, after game data has initialized.
function variants<T>(
  salt: number,
  items: () => readonly T[],
  seedOf: (person: Wearer) => number = (person) => person.seed ?? 0,
) {
  return Object.assign(
    (person: Wearer, offset = 0) => variation(seedOf(person) ^ salt, items(), offset),
    { items },
  );
}

// The same weapon points right under its rider and down-left in the hand.
function blade(style: string, item: Pick<Item, 'icon'>, horizontalDegrees: number) {
  return {
    style,
    mount: { source: item.icon, rotateDegrees: horizontalDegrees },
    sword: { source: item.icon, rotateDegrees: horizontalDegrees + 135 },
  };
}

export const weapon = variants(
  0x53a7,
  () => [
    blade('jade', transportSwordMap.bodyForging, -135),
    blade('ember', thousandYearBlade, -48),
    blade('starflash', starflash, -135),
    blade('tide', remnantSaber, -49),
    blade('cleaver', exaltedMountainCleaver, -135),
    blade('bloom', jadeBloomtongueV, -32),
    blade('voidflash', voidflash, -135),
    blade('frost', morphicBlade, -132),
    blade('sun', refinedDaggerVI, -135),
    blade('azure', bladeOfFirstMountain, -44),
  ],
  bladeSeed,
);

// A single selection keeps the tools, ingredients and medicine of one maker together.
const formula = variants(0xdf2, () => [
  {
    remedy: condensedQiElixirMap.bodyForging,
    vial: distillationVialIII,
    cauldron: anchoringTripod,
    herb: lesserYuheHerb,
    pill: boostPillMap.fist.bodyForging,
  },
  {
    remedy: furyDistillation,
    vial: furyDistillation,
    cauldron: pressureForgeCauldron,
    herb: ninefoldPhoenixBloom,
    pill: copperedgePillMap.bodyForging,
  },
  {
    remedy: distillationVialV,
    vial: distillationVialV,
    cauldron: tidalHarvestCauldronIII,
    herb: lesserShuiBlossom,
    pill: healingPillMap.bodyForging,
  },
  {
    remedy: jiankangDistillation,
    vial: jiankangDistillation,
    cauldron: convergingJadeCauldron,
    herb: trueflameOrchid,
    pill: jadeBodyPillMap.bodyForging,
  },
  {
    remedy: moonmeldDistillation,
    vial: moonmeldDistillation,
    cauldron: stellarFurnace,
    herb: voidLotus,
    pill: shiningPill,
  },
]);

export function forgedSeed(person: Wearer) {
  const since = person.state.since;
  return (
    Math.imul(person.seed ?? 0, 9721) ^ Math.round((typeof since === 'number' ? since : 0) * 4)
  );
}

export const equipment = {
  forgedSword: (person: Wearer) => weapon({ state: { bladeSeed: forgedSeed(person) } }).sword,
  hammer: variants(0x390f, () => [
    siegebreakerHammer.icon,
    nineMountainHammer.icon,
    { source: breakerMallet.icon, rotateDegrees: 10 },
    siegefireHammer.icon,
    { source: shatterstrike.icon, mirror: true },
  ]),
  ingot: variants(0x186c, () => [
    orichalcumIngot.icon,
    { source: artefactBlankMap.bodyForging.icon, rotateDegrees: -103 },
    zongshiIngot.icon,
  ]),
  ore: variants(0xba45, () => [
    deepCopper.icon,
    bloodIron.icon,
    coldIron.icon,
    resonatingSilver.icon,
    netherJade.icon,
    shadowedViridium.icon,
  ]),
  remedy: (person: Wearer) => formula(person).remedy.icon,
  vial: (person: Wearer) => formula(person).vial.icon,
  cauldron: (person: Wearer) => formula(person).cauldron.icon,
  herb: (person: Wearer) => formula(person).herb.icon,
  pill: (person: Wearer) => formula(person).pill.icon,
  sword: (person: Wearer, offset = 0) => weapon(person, offset).sword,
  mount: (person: Wearer, offset = 0) => weapon(person, offset).mount,
} satisfies Record<string, (person: Wearer) => WorldSpriteImage>;

export function bladeStyle(person: Wearer) {
  return weapon(person).style;
}

function bladeSeed(person: Wearer) {
  const seed = person.state.bladeSeed;
  return typeof seed === 'number' ? seed : (person.seed ?? 0);
}

/** Ingredients and remedies keep their maker's palette after a handoff. */
export function carried(person: Wearer, item: string): WorldSpriteImage {
  if (item === 'sword') return equipment.sword(person);
  const maker =
    typeof person.state.itemSeed === 'number' ? { seed: person.state.itemSeed, state: {} } : person;
  const stock: Record<string, (owner: Wearer) => WorldSpriteImage> = equipment;
  if (Object.hasOwn(stock, item)) return stock[item](maker);
  const images: Record<string, string> = props;
  return Object.hasOwn(images, item) ? images[item] : props.scroll;
}

export function equipmentImages(): WorldSpriteImage[] {
  return [
    ...weapon.items().map((b) => b.mount),
    ...equipment.hammer.items(),
    ...equipment.ore.items(),
    ...equipment.ingot.items(),
    ...formula.items().flatMap((recipe) => Object.values(recipe).map((item) => item.icon)),
  ];
}

/** When the pair would wear matching blades, lend one to the unarmed disciple. */
export function pairedSword(
  a: WorldSceneParticipant,
  b: WorldSceneParticipant,
  wearer: WorldSceneParticipant,
) {
  const borrower = !a.tags.has('blade') && b.tags.has('blade') ? a : b;
  const offset = borrower === wearer && bladeStyle(a) === bladeStyle(b) ? 1 : 0;
  return weapon(wearer, offset);
}
