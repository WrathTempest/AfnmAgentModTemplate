import { itemMap } from '../items/items';
import { firmamentConvergence } from '../monsters/firmament/firmamentConvergence';
import { firmamentSentinel } from '../monsters/firmament/firmamentSentinel';
import { cinderMote } from '../monsters/soulshard/cinderMote';
import { cinderWraith } from '../monsters/soulshard/cinderWraith';
import { hollowbackBeetle } from '../monsters/lifeFlourishing/hollowbackBeetle';
import { latticefangStalker } from '../monsters/lifeFlourishing/latticefangStalker';
import { bloomstoneColossus } from '../monsters/yuMai/bloomstoneColossus';
import { jadewombMatron } from '../monsters/yuMai/jadewombMatron';
import { bloomsporeRoostmoth } from '../monsters/pillarCreation/bloomsporeRoostmoth';
import { jaderendStalker } from '../monsters/pillarCreation/jaderendStalker';
import { transportSwords } from '../items/mount/transportSword';
import { lesserShuiBlossom } from '../items/material/shuiBlossom';
import { voidLotus } from '../items/material/voidLotus';
import { ninefoldPhoenixBloom } from '../items/material/taiKongHerbs';
import { trueflameOrchid } from '../items/material/trueflameOrchid';
import { lesserYuheHerb } from '../items/material/yuheHerb';
import road from '../../assets/worldShaping/roads/road.webp';
import dock from '../../assets/worldShaping/roads/dock.webp';
import bridge from '../../assets/worldShaping/roads/bridge.webp';
import bridgeiron from '../../assets/worldShaping/roads/bridge-iron.webp';
import { props } from '../life/worldAspects/scenes/shared/props';

export function treasureIcon(name: string) {
  const item = itemMap[name];
  return item?.kind === 'battle_treasure' ? item.icon : undefined;
}
export function travelSword() {
  const sword = transportSwords.find((item) => item.realm === 'mundane');
  if (!sword) throw Error('Missing travel sword');
  return sword.icon;
}
export function settlementArt(): Record<string, string> {
  return {
    road: road,
    dock: dock,
    bridge: bridge,
    'bridge-iron': bridgeiron,
    'prop-herb': lesserYuheHerb.icon,
    'prop-herbJade': trueflameOrchid.icon,
    'prop-herbFire': ninefoldPhoenixBloom.icon,
    'prop-herbStar': voidLotus.icon,
    'prop-herbTide': lesserShuiBlossom.icon,
    'prop-sword': travelSword(),
    JaderendStalker: jaderendStalker.image,
    'JaderendStalker-offensive': jaderendStalker.offensiveImage?.image ?? jaderendStalker.image,
    BloomsporeRoostmoth: bloomsporeRoostmoth.image,
    'BloomsporeRoostmoth-offensive':
      bloomsporeRoostmoth.offensiveImage?.image ?? bloomsporeRoostmoth.image,
    BloomstoneColossus: bloomstoneColossus.image,
    'BloomstoneColossus-offensive':
      bloomstoneColossus.offensiveImage?.image ?? bloomstoneColossus.image,
    LatticefangStalker: latticefangStalker.image,
    'LatticefangStalker-offensive':
      latticefangStalker.offensiveImage?.image ?? latticefangStalker.image,
    JadewombMatron: jadewombMatron.image,
    'JadewombMatron-offensive': jadewombMatron.offensiveImage?.image ?? jadewombMatron.image,
    HollowbackBeetle: hollowbackBeetle.image,
    'HollowbackBeetle-offensive': hollowbackBeetle.offensiveImage?.image ?? hollowbackBeetle.image,
    cinderWraith: cinderWraith.image,
    'cinderWraith-offensive': cinderWraith.offensiveImage?.image ?? cinderWraith.image,
    CinderMote: cinderMote.image,
    'CinderMote-offensive': cinderMote.offensiveImage?.image ?? cinderMote.image,
    FirmamentSentinel: firmamentSentinel.image,
    FirmamentConvergence: firmamentConvergence.image,
    'prop-incense': props.incense,
    'prop-smoke': props.smoke,
    'prop-skiff': props.skiff,
    'prop-blossom': props.blossom,
    'prop-jadeScript': props.jadeScript,
    'prop-fateKnot': props.fateKnot,
    'prop-spool': props.spool,
    'prop-facet': props.facet,
    'prop-manual': props.manual,
    'prop-mirror': props.mirror,
    'prop-fateNeedle': props.fateNeedle,
    'prop-scroll': props.scroll,
    'prop-prism': props.prism,
    'prop-fateWard': props.fateWard,
  };
}
