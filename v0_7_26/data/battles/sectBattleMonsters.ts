import type { EnemyEntity } from '../../types/entity';
import type { Realm } from '../../types/realm';
import type {
  BattleArtLoadout,
  BattleEnemyBalance,
  BattleUnitDefinition,
} from '../../types/battle';
import { balanceBattleEnemy } from '../../battle/enemyBalance';
import { sectMonsterLoadouts } from '../battleArts/monster/sectMonsterLoadouts';
import { ratascar } from '../monsters/bodyForging/ratascar';
import { gorashi } from '../monsters/bodyForging/gorashi';
import { xiaobu } from '../monsters/bodyForging/xiaobu';
import { leachong } from '../monsters/bodyForging/leachong';
import { jurenzai } from '../monsters/bodyForging/jurenzai';
import { shizheCollosus } from '../monsters/bodyForging/shizheCollosus';
import { shanwonui } from '../monsters/meridianOpening/shanwonui';
import { feathzui } from '../monsters/meridianOpening/feathzui';
import { houlu } from '../monsters/meridianOpening/houlu';
import { xuanBian } from '../monsters/meridianOpening/xuanBian';
import { quijian } from '../monsters/meridianOpening/quijian';
import { fuyun } from '../monsters/meridianOpening/fuyun';
import { awakenedBoulder } from '../monsters/qiCondensation/awakenedBoulder';
import { maLingzhu } from '../monsters/qiCondensation/malingzhu';
import { hucao } from '../monsters/qiCondensation/hucao';
import { geziKite } from '../monsters/qiCondensation/geziKite';
import { keshu } from '../monsters/qiCondensation/keshu';
import { caojing } from '../monsters/qiCondensation/caojing';
import { shamen } from '../monsters/coreFormation/shamen';
import { shashe } from '../monsters/coreFormation/shashe';
import { lingfeng } from '../monsters/coreFormation/lingfeng';
import { stoneBee } from '../monsters/coreFormation/stoneBee';
import { azuriteAutomaton } from '../monsters/coreFormation/azuriteAutomaton';
import { zhiyan } from '../monsters/coreFormation/zhiyan';
import { baiXiong } from '../monsters/pillarCreation/baiXiong';
import { tianshanJunwang } from '../monsters/pillarCreation/tianshanJunwang';
import { yumao } from '../monsters/pillarCreation/yumao';
import { daluHuoxin } from '../monsters/pillarCreation/daluHuoxin';
import { linghuangWeaver } from '../monsters/pillarCreation/linghuangWeaver';
import { shujingOscillator } from '../monsters/pillarCreation/shujingOscillator';
import { shunyi } from '../monsters/lifeFlourishing/shunyi';
import { huankai } from '../monsters/lifeFlourishing/huankai';
import { fangxie } from '../monsters/lifeFlourishing/fangxie';
import { baijin } from '../monsters/lifeFlourishing/baijin';
import { fengHao } from '../monsters/lifeFlourishing/fengHao';
import { luyin } from '../monsters/lifeFlourishing/luyin';

export const sectBattleRealms: readonly Realm[] = [
  'meridianOpening',
  'qiCondensation',
  'coreFormation',
  'pillarCreation',
  'lifeFlourishing',
];

export function createBattleEnemy(
  source: EnemyEntity,
  arts: BattleArtLoadout,
  balance: BattleEnemyBalance,
): BattleUnitDefinition {
  return balanceBattleEnemy(
    {
      name: source.name,
      displayName: source.displayName,
      realm: source.realm,
      primarySchool: 'none',
      scale: source.imageScale,
      image: {
        idle: source.image,
        hit: source.hitImage?.image,
        hitScale: source.hitImage?.scale,
        offensive: source.offensiveImage?.image,
        offensiveScale: source.offensiveImage?.scale,
        aggressive: source.aggressiveImage?.image,
        aggressiveScale: source.aggressiveImage?.scale,
        defensive: source.defensiveImage?.image,
        defensiveScale: source.defensiveImage?.scale,
        utility: source.utilityImage?.image,
        utilityScale: source.utilityImage?.scale,
        support: source.supportImage?.image,
        supportScale: source.supportImage?.scale,
      },
      arts,
    },
    balance,
  );
}

export const ratascarBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  ratascar,
  sectMonsterLoadouts.ratascar,
  { difficulty: 'easy', profile: 'striker' },
);

export const gorashiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  gorashi,
  sectMonsterLoadouts.gorashi,
  { difficulty: 'medium', profile: 'durable' },
);

export const xiaobuBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  xiaobu,
  sectMonsterLoadouts.xiaobu,
  { difficulty: 'hard', profile: 'balanced' },
);

export const leachongBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  leachong,
  sectMonsterLoadouts.leachong,
  { difficulty: 'medium', profile: 'striker' },
);

export const jurenzaiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  jurenzai,
  sectMonsterLoadouts.jurenzai,
  { difficulty: 'hard', profile: 'balanced' },
);

export const shizheCollosusBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(shizheCollosus, sectMonsterLoadouts.shizhe, {
    difficulty: 'hard',
    profile: 'durable',
  });

export const shanwonuiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  shanwonui,
  sectMonsterLoadouts.shanwonui,
  { difficulty: 'medium', profile: 'durable' },
);

export const feathzuiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  feathzui,
  sectMonsterLoadouts.feathzui,
  { difficulty: 'easy', profile: 'striker' },
);

export const houluBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  houlu,
  sectMonsterLoadouts.houlu,
  { difficulty: 'medium', profile: 'balanced' },
);

export const xuanBianBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  xuanBian,
  sectMonsterLoadouts.xuanBian,
  { difficulty: 'medium', profile: 'striker' },
);

export const quijianBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  quijian,
  sectMonsterLoadouts.quijian,
  { difficulty: 'hard', profile: 'balanced' },
);

export const fuyunBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  fuyun,
  sectMonsterLoadouts.fuyun,
  { difficulty: 'hard', profile: 'striker' },
);

export const awakenedBoulderBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(awakenedBoulder, sectMonsterLoadouts.boulder, {
    difficulty: 'medium',
    profile: 'durable',
  });

export const maLingzhuBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  maLingzhu,
  sectMonsterLoadouts.maLingzhu,
  { difficulty: 'medium', profile: 'balanced' },
);

export const hucaoBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  hucao,
  sectMonsterLoadouts.hucao,
  { difficulty: 'easy', profile: 'striker' },
);

export const geziKiteBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  geziKite,
  sectMonsterLoadouts.geziKite,
  { difficulty: 'easy', profile: 'striker' },
);

export const keshuBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  keshu,
  sectMonsterLoadouts.keshu,
  { difficulty: 'hard', profile: 'durable' },
);

export const caojingBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  caojing,
  sectMonsterLoadouts.caojing,
  { difficulty: 'hard', profile: 'striker' },
);

export const shamenBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  shamen,
  sectMonsterLoadouts.shamen,
  { difficulty: 'medium', profile: 'durable' },
);

export const shasheBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  shashe,
  sectMonsterLoadouts.shashe,
  { difficulty: 'medium', profile: 'durable' },
);

export const lingfengBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  lingfeng,
  sectMonsterLoadouts.lingfeng,
  { difficulty: 'medium', profile: 'striker' },
);

export const stoneBeeBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  stoneBee,
  sectMonsterLoadouts.stoneBee,
  { difficulty: 'easy', profile: 'striker' },
);

export const azuriteAutomatonBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(azuriteAutomaton, sectMonsterLoadouts.automaton, {
    difficulty: 'hard',
    profile: 'durable',
  });

export const zhiyanBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  zhiyan,
  sectMonsterLoadouts.zhiyan,
  { difficulty: 'medium', profile: 'balanced' },
);

export const baiXiongBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  baiXiong,
  sectMonsterLoadouts.baiXiong,
  { difficulty: 'hard', profile: 'durable' },
);

export const tianshanJunwangBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(tianshanJunwang, sectMonsterLoadouts.tianshan, {
    difficulty: 'medium',
    profile: 'balanced',
  });

export const yumaoBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  yumao,
  sectMonsterLoadouts.yumao,
  { difficulty: 'medium', profile: 'balanced' },
);

export const daluHuoxinBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  daluHuoxin,
  sectMonsterLoadouts.dalu,
  { difficulty: 'medium', profile: 'striker' },
);

export const linghuangWeaverBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(linghuangWeaver, sectMonsterLoadouts.weaver, {
    difficulty: 'hard',
    profile: 'balanced',
  });

export const shujingOscillatorBattleEnemy: BattleUnitDefinition =
  createBattleEnemy(shujingOscillator, sectMonsterLoadouts.oscillator, {
    difficulty: 'hard',
    profile: 'durable',
  });

export const shunyiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  shunyi,
  sectMonsterLoadouts.shunyi,
  { difficulty: 'medium', profile: 'balanced' },
);

export const huankaiBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  huankai,
  sectMonsterLoadouts.huankai,
  { difficulty: 'medium', profile: 'durable' },
);

export const fangxieBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  fangxie,
  sectMonsterLoadouts.fangxie,
  { difficulty: 'easy', profile: 'striker' },
);

export const baijinBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  baijin,
  sectMonsterLoadouts.baijin,
  { difficulty: 'medium', profile: 'striker' },
);

export const fengHaoBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  fengHao,
  sectMonsterLoadouts.fengHao,
  { difficulty: 'hard', profile: 'durable' },
);

export const luyinBattleEnemy: BattleUnitDefinition = createBattleEnemy(
  luyin,
  sectMonsterLoadouts.luyin,
  { difficulty: 'medium', profile: 'balanced' },
);
