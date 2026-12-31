import type { BattleStep } from '../../types/event';
import type { BattleUnitDefinition } from '../../types/battle';
import { balanceBattleEnemy } from '../../battle/enemyBalance';
import { sectBattleBuilds, sectBattleLoadout } from '../../battle/sectBuilds';
import { demonicStrongholdName } from '../locations/locationNames';
import { qiaoSuyin } from '../characters/demonic/qiaoSuyin';
import { householdTithe } from '../battleArts/monster/householdTithe';
import discipleImage from '../../assets/npc/demonicCultivator2.png';
import discipleHit from '../../assets/npc/demonicCultivator2-hit.png';
import discipleAttack from '../../assets/npc/demonicCultivator2-offensive.png';

// The front line spends health to attack. The keepers sustain it, rewarding a flank.
const raider: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Ravine Blood Raider',
    realm: 'coreFormation',
    primarySchool: 'blood',
    image: {
      idle: discipleImage,
      hit: discipleHit,
      aggressive: discipleAttack,
    },
    arts: sectBattleLoadout(sectBattleBuilds.blood[0], 'innerDisciple'),
  },
  { difficulty: 'mediumhard', profile: 'striker' },
);

const keeper: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Ravine Blood Keeper',
    realm: 'coreFormation',
    primarySchool: 'blood',
    image: {
      idle: discipleImage,
      hit: discipleHit,
      aggressive: discipleAttack,
    },
    arts: sectBattleLoadout(sectBattleBuilds.blood[1], 'innerDisciple'),
  },
  { difficulty: 'mediumhard', profile: 'durable' },
);

// Support commander: strengthens her attendants, then draws on their health.
// Remove the attendants before committing to a prolonged fight with her.
export const qiaoSuyinBattle: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: qiaoSuyin.name,
    realm: 'lifeFlourishing',
    primarySchool: 'blood',
    image: {
      idle: qiaoSuyin.image,
      hit: qiaoSuyin.hitImage?.image,
      hitScale: qiaoSuyin.hitImage?.scale,
      offensive: qiaoSuyin.offensiveImage?.image,
      offensiveScale: qiaoSuyin.offensiveImage?.scale,
      aggressive: qiaoSuyin.offensiveImage?.image,
      aggressiveScale: qiaoSuyin.offensiveImage?.scale,
      support: qiaoSuyin.offensiveImage?.image,
      supportScale: qiaoSuyin.offensiveImage?.scale,
    },
    arts: {
      ...sectBattleLoadout(sectBattleBuilds.blood[1], 'elder'),
      utility: householdTithe,
    },
  },
  { difficulty: 'veryhard', profile: 'durable' },
);

const warden: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Demonic Formation Warden',
    realm: 'pillarCreation',
    primarySchool: 'weapon',
    image: { idle: discipleImage, hit: discipleHit, aggressive: discipleAttack },
    arts: sectBattleLoadout(sectBattleBuilds.weapon[1], 'coreDisciple'),
  },
  { difficulty: 'mediumhard', profile: 'durable' },
);

const seniorRaider: BattleUnitDefinition = balanceBattleEnemy(
  {
    ...raider,
    name: 'Ravine Blood Enforcer',
    realm: 'pillarCreation',
    arts: sectBattleLoadout(sectBattleBuilds.blood[0], 'coreDisciple'),
  },
  { difficulty: 'hard', profile: 'striker' },
);

const seniorKeeper: BattleUnitDefinition = balanceBattleEnemy(
  {
    ...keeper,
    name: 'Ravine Blood Attendant',
    realm: 'pillarCreation',
    arts: sectBattleLoadout(sectBattleBuilds.blood[1], 'coreDisciple'),
  },
  { difficulty: 'hard', profile: 'durable' },
);

const initiate: BattleUnitDefinition = balanceBattleEnemy(
  {
    name: 'Ravine Demonic Initiate',
    realm: 'qiCondensation',
    primarySchool: 'blood',
    image: { idle: discipleImage, hit: discipleHit, aggressive: discipleAttack },
    arts: sectBattleLoadout(sectBattleBuilds.blood[0], 'outerDisciple'),
  },
  { difficulty: 'mediumhard', profile: 'striker' },
);

const setup: BattleStep['setup'] = {
  arena: 'ruinedMasonry',
  location: demonicStrongholdName,
  capacity: 7,
  discipleDeployment: { realm: 'coreFormation', higherRealmLimit: 2 },
  enemies: [],
  treasures: ['Ravine Command Seal'],
  rewards: { victory: { items: [] } },
};

export const strongholdBattles = {
  approach: {
    ...setup,
    arena: 'shadowRavine',
    enemies: [
      { unit: initiate, position: { x: 14, y: 3 } },
      { unit: initiate, position: { x: 14, y: 7 } },
      { unit: raider, position: { x: 18, y: 5 } },
      { unit: keeper, position: { x: 21, y: 5 } },
    ],
    waves: [
      {
        delay: 12,
        units: [
          { unit: initiate, position: { x: 24, y: 2 } },
          { unit: initiate, position: { x: 24, y: 5 } },
          { unit: initiate, position: { x: 24, y: 8 } },
        ],
      },
      {
        delay: 25,
        units: [
          { unit: raider, position: { x: 24, y: 5 } },
          { unit: initiate, position: { x: 24, y: 3 } },
          { unit: initiate, position: { x: 24, y: 7 } },
        ],
      },
    ],
  },
  gate: {
    ...setup,
    discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
    enemies: [
      { unit: seniorRaider, position: { x: 16, y: 3 } },
      { unit: warden, position: { x: 16, y: 7 } },
      { unit: seniorKeeper, position: { x: 21, y: 5 } },
    ],
    waves: [
      {
        delay: 12,
        units: [
          { unit: raider, position: { x: 24, y: 3 } },
          { unit: keeper, position: { x: 24, y: 5 } },
          { unit: raider, position: { x: 24, y: 7 } },
        ],
      },
      {
        delay: 25,
        units: [
          { unit: raider, position: { x: 24, y: 2 } },
          { unit: raider, position: { x: 24, y: 5 } },
          { unit: keeper, position: { x: 24, y: 8 } },
        ],
      },
      {
        delay: 40,
        units: [
          { unit: seniorRaider, position: { x: 24, y: 3 } },
          { unit: seniorKeeper, position: { x: 24, y: 7 } },
        ],
      },
    ],
  },
  sanctuary: {
    ...setup,
    discipleDeployment: { realm: 'pillarCreation', higherRealmLimit: 0 },
    arena: 'templeSlate',
    enemies: [
      { unit: qiaoSuyinBattle, position: { x: 17, y: 5 } },
      { unit: seniorKeeper, position: { x: 22, y: 3 } },
      { unit: warden, position: { x: 22, y: 7 } },
    ],
    waves: [
      {
        delay: 12,
        units: [
          { unit: raider, position: { x: 24, y: 3 } },
          { unit: initiate, position: { x: 24, y: 5 } },
          { unit: raider, position: { x: 24, y: 7 } },
        ],
      },
      {
        delay: 25,
        units: [
          { unit: keeper, position: { x: 24, y: 2 } },
          { unit: raider, position: { x: 24, y: 5 } },
          { unit: keeper, position: { x: 24, y: 8 } },
        ],
      },
      {
        delay: 40,
        units: [
          { unit: seniorKeeper, position: { x: 24, y: 3 } },
          { unit: raider, position: { x: 24, y: 7 } },
        ],
      },
    ],
  },
} satisfies Record<string, BattleStep['setup']>;
