import { CurrentCombatState } from '../types/combat';
import {
  PlayerEntity,
  EnemyEntity,
  CombatEntity,
  RotationStoredRule,
  OpenerStoredRule,
  StanceRule,
  SingleStance,
  ConditionalStoredRule,
  realmToTier,
  BreakthroughState,
} from '../types';
import { createPlayerCombatEntity } from './createPlayerCombatEntity';
import { getFullItem } from './getFullItem';
import { getTechniqueSlots } from './getTechniqueSlots';
import { getVariablesFromEntity } from './getVariablesFromEntity';
import { initialisePlayerCombatEquipment } from './initialisePlayerCombatEquipment';
import { conditionFromStoredRule } from './storedRuleUtils';
import { applyTechniqueAttunements, techniqueFromKnown } from './techniqueFromKnown';

export const playerToEnemyEntity = (
  player: PlayerEntity,
  noEnhancement: boolean,
  breakthrough: BreakthroughState,
): EnemyEntity => {
  const combatEntity: CombatEntity = createPlayerCombatEntity(player, breakthrough);
  // createPlayerCombatEntity already resolves the active pose pack against the
  // entity's live combat variables, so its portrait is the one to mirror.
  const baseImage = combatEntity.image;
  combatEntity.entityType = 'Enemy';
  combatEntity.stats.hp = getVariablesFromEntity(combatEntity).get('maxhp') ?? combatEntity.stats.maxhp;

  const fakeCombatState: CurrentCombatState = {
    player: player,
    playerState: combatEntity,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: combatEntity,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 0,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    lastEnemyStance: undefined,
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
    gameFlags: {},
  };

  initialisePlayerCombatEquipment(player, combatEntity, fakeCombatState);

  const rotationStances = player.stances.filter((e) => e.stanceRule?.kind === 'rotation');
  rotationStances.sort(
    (a, b) =>
      ((a.stanceRule as RotationStoredRule).position ?? 0) -
      ((b.stanceRule as RotationStoredRule).position ?? 0),
  );

  const openerStances = player.stances.filter((e) => e.stanceRule?.kind === 'opener');
  openerStances.sort(
    (a, b) =>
      ((a.stanceRule as OpenerStoredRule).position ?? 0) -
      ((b.stanceRule as OpenerStoredRule).position ?? 0),
  );

  const conditionalStances = player.stances.filter((e) => e.stanceRule?.kind === 'conditional');

  // Mirror the player's stored stances and cycles on the manifested enemy so
  // updateEnemyStance routes through the shared `selectNextStoredStance` path.
  // Without this the manifested form would evaluate stance rules via the
  // legacy stanceRotation/rotationOverrides walk and disagree with how the
  // player entity evaluates the same stances on the other side of the fight
  // (issue #7241).
  const enemyEntity: EnemyEntity = {
    name:
      player.forename +
      ' ' +
      player.surname +
      ` (${realmToTier[player.realm]} ${player.realmProgress})`,
    image: baseImage,
    imageScale: 1,
    realm: player.realm,
    realmProgress: player.realmProgress,
    difficulty: 'medium',
    battleLength: 'medium',
    pillsPerRound: player.socialStats.pillsPerRound,
    stances: [
      ...player.stances.map((e) => ({
        name: e.name,
        techniques: e.techniques
          .map((e) => player.knownTechniques.find((k) => k.name === e))
          .filter((e, i) => e !== undefined && i < getTechniqueSlots(player.realm))
          .map((e) => (noEnhancement ? { ...e!, enhancement: 0 } : e))
          .map((known) =>
            applyTechniqueAttunements(techniqueFromKnown(known), combatEntity.attunements),
          ),
      })),
    ],
    stanceRotation: [
      ...rotationStances.map(
        (e): StanceRule => ({
          kind: 'single',
          stance: e.name,
        }),
      ),
    ],
    rotationOverrides: [
      ...openerStances.map(
        (e): SingleStance => ({
          kind: 'single',
          stance: e.name,
          condition: '1',
        }),
      ),
      ...conditionalStances.map(
        (e): SingleStance => ({
          kind: 'single',
          stance: e.name,
          condition: conditionFromStoredRule(e.stanceRule as ConditionalStoredRule),
          repeatable: true,
        }),
      ),
    ],
    playerStyleStances: player.stances,
    playerStyleCycles: player.currentStyle?.conditionalCycles,
    drops: [],
    preconfiguredCombatEntity: combatEntity,
    pills: (player.currentAutoUseLoadout?.slots ?? [])
      .map((e) => {
        const itemName = e.item;
        if (!itemName) return undefined;

        const item = getFullItem({ name: itemName });

        if (
          (item.kind !== 'pill' || item.pillKind !== 'combat') &&
          item.kind !== 'concoction' &&
          item.kind !== 'consumable'
        ) {
          return undefined;
        }

        return {
          condition: '1',
          pill: item,
        };
      })
      .filter((e) => e !== undefined),
  };

  // Initialise enemyStanceData on the combat entity when the manifested form
  // carries player-style stances, so updateEnemyStance routes through the
  // unified selector.
  if (enemyEntity.playerStyleStances) {
    combatEntity.playerStyleStances = enemyEntity.playerStyleStances;
    combatEntity.playerStyleCycles = enemyEntity.playerStyleCycles;
    combatEntity.enemyStanceData = {
      playerStanceIndex: 0,
      usedPlayerStanceOpeners: [],
      lastPlayerStance: '',
      lastCycleKey: undefined,
    };
  }

  return enemyEntity;
};
