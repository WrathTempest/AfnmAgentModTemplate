import type { TokenItem } from '../../../types/item';
import type { Realm } from '../../../types/realm';
import quartzIcon from '../../../assets/item/combatConsumable/QuartzTreasureSlip.png';
import rubyIcon from '../../../assets/item/combatConsumable/RubyTreasureSlip.png';
import jadeIcon from '../../../assets/item/combatConsumable/JadeTreasureSlip.png';
import emeraldIcon from '../../../assets/item/combatConsumable/EmeraldTreasureSlip.png';
import sapphireIcon from '../../../assets/item/combatConsumable/SapphireTreasureSlip.png';
import amethystIcon from '../../../assets/item/combatConsumable/AmethystTreasureSlip.png';
import opalIcon from '../../../assets/item/combatConsumable/OpalTreasureSlip.png';
import topazIcon from '../../../assets/item/combatConsumable/TopazTreasureSlip.png';
import diamondIcon from '../../../assets/item/combatConsumable/DiamondTreasureSlip.png';
import starRubyIcon from '../../../assets/item/combatConsumable/StarRubyTreasureSlip.png';

export const quartzTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Quartz Treasure Slip',
  description:
    'A milky quartz seal is set into the folded paper. Its rough edge catches your thumb beside the Nine Mountain Sect vault mark.',
  icon: quartzIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'mundane',
  valueTier: 0,
};

export const rubyTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Ruby Treasure Slip',
  description:
    'A deep red ruby is fixed in the centre of this narrow paper slip. The red wax around it has been stamped with the Nine Mountain Sect vault mark.',
  icon: rubyIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
  valueTier: 0,
};

export const jadeTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Jade Treasure Slip',
  description:
    'A round jade seal rests against the paper, held by a green cord passed through two neat cuts. It stays cool beneath your finger even after the slip has warmed in your hand.',
  icon: jadeIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
  valueTier: 0,
};

export const emeraldTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Emerald Treasure Slip',
  description:
    'A rectangular emerald is set into dark green wax on this folded slip. Light passes through the stone onto the Nine Mountain Sect vault mark beneath it.',
  icon: emeraldIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
  valueTier: 0,
};

export const sapphireTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Sapphire Treasure Slip',
  description:
    'A blue sapphire sits in a silver clasp across the fold of this paper slip. The clasp must be lifted before the Nine Mountain Sect vault mark can be read.',
  icon: sapphireIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 0,
};

export const amethystTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Amethyst Treasure Slip',
  description:
    'A violet amethyst is bound to the face of this slip with silver thread. The paper smells faintly of the incense used to dry its seal.',
  icon: amethystIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 0,
};

export const opalTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Opal Treasure Slip',
  description:
    'A pale opal is set into the wax seal of this paper slip. Its colours shift as you turn it, while the Nine Mountain Sect vault mark stays fixed beneath the stone.',
  icon: opalIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 0,
};

export const topazTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Topaz Treasure Slip',
  description:
    'An amber topaz is held in a narrow gold setting at the top of this slip. The paper beneath it carries the Nine Mountain Sect vault mark in dark ink.',
  icon: topazIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'worldShaping',
  valueTier: 0,
};

export const diamondTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Diamond Treasure Slip',
  description:
    'A clear diamond is fixed to this black paper slip. Its sharp glints make the silver Nine Mountain Sect vault mark appear and disappear as you turn it.',
  icon: diamondIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'innerGenesis',
  valueTier: 0,
};

export const starRubyTreasureSlip: TokenItem = {
  kind: 'token',
  name: 'Star Ruby Treasure Slip',
  description:
    'A dark ruby sits in the seal of this paper slip. A pale star crosses the stone when it catches the light, above the Nine Mountain Sect vault mark.',
  icon: starRubyIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'soulAscension',
  valueTier: 0,
};

export const treasureSlips: Record<Realm, TokenItem> = {
  mundane: quartzTreasureSlip,
  bodyForging: rubyTreasureSlip,
  meridianOpening: jadeTreasureSlip,
  qiCondensation: emeraldTreasureSlip,
  coreFormation: sapphireTreasureSlip,
  pillarCreation: amethystTreasureSlip,
  lifeFlourishing: opalTreasureSlip,
  worldShaping: topazTreasureSlip,
  innerGenesis: diamondTreasureSlip,
  soulAscension: starRubyTreasureSlip,
};
