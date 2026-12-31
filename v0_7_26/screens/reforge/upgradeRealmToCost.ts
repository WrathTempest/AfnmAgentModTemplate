import Prando from 'prando';
import { Item, ItemDesc, Realm } from '../../types';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../data/items/material/spiritGrass';
import { bloodIron, coldIron, ironOre } from '../../data/items/material/iron';
import { spiritCoreMap } from '../../data/items/material/spiritCore';
import {
  compressedZongshiIngot,
  coreZongshiIngot,
  zongshiIngot,
} from '../../data/items/material/zongshiIngot';
import { upgradeJadeV, upgradeJadeVI } from '../../data/items/upgradeJade';
import { hardClaw, marbledClaw, smallClaw } from '../../data/items/material/claw';
import { marbledFur, thickFur, thinFur } from '../../data/items/material/fur';
import { hardScale, marbledScale, smallScale } from '../../data/items/material/scale';
import { marbledHide, thickHide, thinHide } from '../../data/items/material/hide';
import { hardBone, marbledBone, smallBone } from '../../data/items/material/bone';
import { lesserYuheHerb, yuheHerb } from '../../data/items/material/yuheHerb';
import { lesserShuiBlossom, shuiBlossom } from '../../data/items/material/shuiBlossom';
import { jiankangFlower } from '../../data/items/material/jiankang';
import { qiteraFiber } from '../../data/items/material/qiteraFiber';
import { spiritDewBud } from '../../data/items/material/spiritDewBud';
import { fleshweavingSprout } from '../../data/items/material/fleshweavingSprout';
import { netherJade } from '../../data/items/material/jade';
import { deepCopper, shimmeringCopperite } from '../../data/items/material/copper';
import { cosmicDroplet } from '../../data/items/material/cosmicDroplet';
import { orichalcumIngot } from '../../data/items/material/orichalcumIngot';
import { etherealHerb } from '../../data/items/material/etherealHerb';
import { soulvine } from '../../data/items/material/soulvine';
import { spiritFlameGrass } from '../../data/items/material/spiritFlameGrass';
import { resonanceQuartz } from '../../data/items/material/resonanceQuartz';
import { pressureEssenceCrystal } from '../../data/items/material/pressureEssenceCrystal';
import { refinedMonsterParts } from '../../data/items/material/refinedMonsterParts';
import { deeppressThorn } from '../../data/items/material/deeppressThorn';
import { nightmantleFiber } from '../../data/items/material/nightmantleFiber';
import { veinweaveFlax } from '../../data/items/material/veinweaveFlax';

export const upgradeRealmToCost = (item: ItemDesc, realm: Realm) => {
  const bfmoDrops: Item[] = [smallClaw, thinFur, smallScale, thinHide, smallBone];
  const moqcDrops: Item[] = [hardClaw, thickFur, hardScale, thickHide, hardBone];
  const cfpcDrops: Item[] = [marbledClaw, marbledFur, marbledScale, marbledHide, marbledBone];
  const lfMaterials: Item[] = [...refinedMonsterParts];

  const bfHerbs: Item[] = [lesserSpiritGrass, lesserYuheHerb, lesserShuiBlossom];
  const moHerbs: Item[] = [lesserSpiritGrass, yuheHerb, shuiBlossom];
  const qcHerbs: Item[] = [greaterSpiritGrass, jiankangFlower, qiteraFiber];
  const cfHerbs: Item[] = [spiritFlameGrass, soulvine, etherealHerb];
  const pcHerbs: Item[] = [infusedSpiritGrass, spiritDewBud, fleshweavingSprout];
  const lfHerbs: Item[] = [livingSpiritGrass, deeppressThorn, nightmantleFiber, veinweaveFlax];

  const bfmoOres: Item[] = [ironOre, coldIron, netherJade];
  const qcOres: Item[] = [bloodIron, deepCopper, shimmeringCopperite];
  const cfOres: Item[] = [zongshiIngot, resonanceQuartz, pressureEssenceCrystal];
  const pcOres: Item[] = [compressedZongshiIngot, cosmicDroplet, orichalcumIngot];
  const lfOres: Item[] = [coreZongshiIngot];

  const rnd = new Prando(item.name);

  const bfmoBeastDrop = bfmoDrops[rnd.nextInt(0, bfmoDrops.length - 1)];
  const qccfBeastDrop = moqcDrops[rnd.nextInt(0, moqcDrops.length - 1)];
  const pclfBeastDrop = cfpcDrops[rnd.nextInt(0, cfpcDrops.length - 1)];
  const lfBeastDrop = lfMaterials[rnd.nextInt(0, lfMaterials.length - 1)];

  const bfHerb = bfHerbs[rnd.nextInt(0, moHerbs.length - 1)];
  const moHerb = moHerbs[rnd.nextInt(0, moHerbs.length - 1)];
  const qcHerb = qcHerbs[rnd.nextInt(0, qcHerbs.length - 1)];
  const cfHerb = cfHerbs[rnd.nextInt(0, cfHerbs.length - 1)];
  const pcHerb = pcHerbs[rnd.nextInt(0, pcHerbs.length - 1)];
  const lfHerb = lfHerbs[rnd.nextInt(0, lfHerbs.length - 1)];

  const bfmoOre = bfmoOres[rnd.nextInt(0, bfmoOres.length - 1)];
  const qcOre = qcOres[rnd.nextInt(0, qcOres.length - 1)];
  const cfOre = cfOres[rnd.nextInt(0, cfOres.length - 1)];
  const pcOre = pcOres[rnd.nextInt(0, pcOres.length - 1)];
  const lfOre = lfOres[rnd.nextInt(0, lfOres.length - 1)];

  const upgradeCost: Record<Realm, ItemDesc[]> = {
    mundane: [
      { ...bfHerb, stacks: 6 },
      { ...bfmoOre, stacks: 5 },
      { ...bfmoBeastDrop, stacks: 8 },
      { ...spiritCoreMap.bodyForging, stacks: 1 },
    ],
    bodyForging: [
      { ...moHerb, stacks: 6 },
      { ...bfmoOre, stacks: 5 },
      { ...bfmoBeastDrop, stacks: 8 },
      { ...spiritCoreMap.bodyForging, stacks: 1 },
    ],
    meridianOpening: [
      { ...qcHerb, stacks: 6 },
      { ...qcOre, stacks: 5 },
      { ...qccfBeastDrop, stacks: 8 },
      { ...spiritCoreMap.meridianOpening, stacks: 1 },
    ],
    qiCondensation: [
      { ...cfHerb, stacks: 6 },
      { ...cfOre, stacks: 5 },
      { ...qccfBeastDrop, stacks: 8 },
      { ...spiritCoreMap.qiCondensation, stacks: 1 },
    ],
    coreFormation: [
      { ...pcHerb, stacks: 6 },
      { ...pcOre, stacks: 5 },
      { ...pclfBeastDrop, stacks: 8 },
      { ...upgradeJadeV, stacks: 1 },
    ],
    pillarCreation: [
      { ...pcHerb, stacks: 6 },
      { ...pcOre, stacks: 5 },
      { ...lfBeastDrop, stacks: 8 },
      { ...upgradeJadeVI, stacks: 1 },
    ],
    lifeFlourishing: [
      { ...lfHerb, stacks: 6 },
      { ...lfOre, stacks: 5 },
      { ...lfBeastDrop, stacks: 8 },
      { ...upgradeJadeVI, stacks: 1 },
    ],
    worldShaping: [],
    innerGenesis: [],
    soulAscension: [],
  };

  return upgradeCost[realm];
};
