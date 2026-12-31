import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { needleFairyShardConfig } from './needleFairyShard';
import { forgelordShardConfig } from './forgelordShard';
import { bifangShardConfig } from './bifangShard';
import { ruGongShardConfig, ruGongShardKey } from './ruGongShard';
import { makerShardConfig, makerShardKey } from './makerShard';
import { ghoulShardConfig, ghoulShardKey } from './ghoulShard';
import { yanshiYunShardConfig, yanshiYunShardKey } from './yanshiYunShard';

export const soulShardDelveMap: Record<string, SoulShardDelveConfig> = {
  needleFairyShard: needleFairyShardConfig,
  forgelordShard: forgelordShardConfig,
  bifangShard: bifangShardConfig,
  [ruGongShardKey]: ruGongShardConfig,
  [makerShardKey]: makerShardConfig,
  [ghoulShardKey]: ghoulShardConfig,
  [yanshiYunShardKey]: yanshiYunShardConfig,
};

export const soulShardDelveConfigs: SoulShardDelveConfig[] = [
  needleFairyShardConfig,
  forgelordShardConfig,
  bifangShardConfig,
  ruGongShardConfig,
  makerShardConfig,
  ghoulShardConfig,
  yanshiYunShardConfig,
];
