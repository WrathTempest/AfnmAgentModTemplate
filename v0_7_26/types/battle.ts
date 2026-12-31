import type { EffectContext } from './battleSimulation';
import type {
  BattleArt,
  BattleArtTargetting,
  BattleArtEffect,
  BattleArtCondition,
  BattleArtType,
  BattleRole,
  BattleSchool,
} from './battleArt';
import type { EntityImage } from './entityImage';
import type { HarmonyAugment, ItemDesc } from './item';
import type { Realm } from './realm';
import type { Scaling } from './stat';
import type { Translatable } from './translatable';
import type { EnemyDifficulty } from './entity';
import type { MusicName } from './audio';
import type { WorldShapingBattle } from './worldShaping';

export type BattleRealmMode = 'fixed' | 'true';

export type BattlePhase = 'preparation' | 'combat' | 'result';
export type BattleSide = 'ally' | 'enemy';
export type BattleOutcome = 'victory' | 'defeat' | 'mutualDefeat';

/** Continuous ground positions, independent of screen pixels. */
export interface BattlePosition {
  x: number;
  y: number;
}

/** One imported battle art per slot. */
export interface BattleArtLoadout {
  martial: BattleArt;
  special?: BattleArt;
  utility?: BattleArt;
  finisher?: BattleArt;
  lifesaving?: BattleArt;
}

export interface SectBattleBuild {
  name: string;
  arts: Required<BattleArtLoadout>;
}

export interface BattleEnemyBalance {
  difficulty: EnemyDifficulty;
  profile?: 'balanced' | 'durable' | 'striker';
}

export interface BattleUnitDefinition {
  /** Portrait and collision size relative to a normal unit of this kind. */
  scale?: number;
  /** Override the collision footprint when the artwork needs a different scale. */
  collisionScale?: number;
  /** Other units may move through this body, which is pushed aside by separation. */
  yieldsToUnits?: boolean;
  // Identity and presentation
  name: string;
  displayName?: Translatable;
  tooltip?: Translatable;
  statsTooltip?: Translatable;
  image: EntityImage;

  // Progression and schools
  realm: Realm;
  primarySchool: BattleSchool | 'none';
  secondarySchool?: BattleSchool;
  /** Enemy stats are derived from this rating, independently of the encounter roster. */
  balance?: BattleEnemyBalance;

  // Battle arts
  arts: BattleArtLoadout;

  // Attributes
  /** Enemies and summons can have authored attributes. Regular units use realm attributes. */
  stats?: { maxhp: number; power: number; maxbarrier: number; speed: number };
}

/** Creation attributes are evaluated against their owner when summoned. */
export interface BattleCreation {
  /** Fragile copies use the selected unit's appearance and optionally its Martial. */
  reflection?: {
    source: 'caster' | 'target';
    hits: number;
    copyMartial?: boolean;
    resourceGain?: {
      trigger: 'martialReleased' | 'damageTaken';
      every: number;
      amount: number;
    };
  };
  scale?: number;
  yieldsToUnits?: boolean;
  /** False excludes hostile individual selection while allowing area damage. */
  targetableIndividually?: boolean;
  /** Shared targets for autonomous effects. Attacks use their own art definitions. */
  targetting?: BattleArtTargetting;
  // Identity and presentation
  name: string;
  displayName?: Translatable;
  image: EntityImage;
  tooltip?: Translatable;
  school: BattleSchool | 'none';

  // Actions and movement
  arts: BattleArtLoadout;
  behaviour: 'pursue' | 'guard' | 'stationary';
  /** Override the default spawn offset with the target point or a position toward its nearest enemy. */
  placement?: 'betweenTargetAndEnemy' | 'atTarget';
  family?: string;
  familyLimit?: number;
  /** False excludes this creation from ally and selfOrAlly targeting. Owned targeting still works. */
  targetableByAllies?: boolean;
  /** Dies without eligible Martial targets in range, independently of cooldowns. */
  diesWithoutTargets?: boolean;
  intervalEffects?: {
    interval: number;
    immediate?: boolean;
    effects: BattleArtEffect[];
  }[];
  /** Guard assignments are suspended while this condition is false. */
  guardCondition?: BattleArtCondition;

  // Attributes
  stats: {
    maxhp: Scaling;
    power: Scaling;
    maxbarrier: Scaling;
    speed: Scaling;
  };

  // Unit-local state
  additionalVariables?: Record<string, number>;
}

export interface BattleRosterUnit {
  // Identity and host reference
  id: string;
  source: 'player' | 'personalDisciple' | 'sectMember' | 'innerWorldTroop' | 'guest' | 'character';
  sourceId: string;

  // Unit definition
  unit: BattleUnitDefinition;

  // Training
  knownArts: string[];
  unlockedSlots: BattleArtType[];

  // Deployment availability
  availability: 'available' | 'injured' | 'busy';
}

export interface BattlePlacement {
  rosterUnitId: string;
  position: BattlePosition;
}

/** Both dragging and grid placement produce the same freely positioned formation. */
export interface BattleFormation {
  /** Personal art choices saved with a formation preset. Disciples retain their sect builds. */
  playerArts?: Partial<Record<BattleArtType, string>>;
  name: string;

  // Deployment
  units: BattlePlacement[];

  // Equipment
  treasures: string[];
  /** The chosen crafted copy, retained independently of its catalogue name. */
  treasureAugments?: Record<string, HarmonyAugment>;
}

export interface BattleBuffStackState {
  // Stacks and lifetime
  stacks: number;
  expiresAt?: number;

  // Scheduled effects
  nextEffectAt?: number[];

  // Resource-local state
  variables?: Record<string, number>;
  sources?: Record<number, { stacks: number; context: EffectContext }>;
}

export interface BattleStatistics {
  // Damage and defeats
  damage: number;
  damageTaken: number;
  kills: number;

  // Support
  healing: number;
  barrier: number;
  damageIntercepted: number;

  // Resource flows
  resourcesBuilt: number;
  resourcesSpent: number;
  finisherQiGenerated: number;
  finisherQiReceived: number;

  // Art usage
  artUses: Record<string, number>;
}

/** Live simulation values are resolved numbers. Art definitions use Scaling. */
export interface BattleUnit {
  // Identity
  id: number;
  rosterUnitId?: string;
  definition: BattleUnitDefinition;
  side: BattleSide;

  // Displayed school and role
  school: BattleSchool | 'none';
  role: BattleRole;

  // Position and movement
  position: BattlePosition;
  speed: number;

  // Combat attributes
  hp: number;
  maxhp: number;
  power: number;
  barrier: number;
  maxbarrier: number;

  // Resources and effect state
  resources: Record<string, BattleBuffStackState>;
  variables: Record<string, number>;

  // Finisher charge
  finisherQi: number;
  maxFinisherQi: number;

  // Action availability
  cooldowns: Record<string, number>;
  lifesavingUsed: boolean;

  // Ownership and lifetime
  ownerId?: number;
  expiresAt?: number;

  // Statistics
  statistics: BattleStatistics;
  artStatistics?: Record<string, BattleStatistics>;
  damageTakenBySource?: Record<number, number>;
}

export interface BattleRewards {
  // Items
  items: ItemDesc[];

  // Other rewards
  money?: number;
  favour?: number;
}

export interface BattleEnemyReference {
  unit: string;
  /** Omit to place the enemy automatically. */
  position?: BattlePosition;
}

export interface BattleEnemyPlacement extends BattleEnemyReference {
  position: BattlePosition;
}

export interface BattleEnemySetup {
  unit: BattleUnitDefinition;
  /** Omit to place the enemy automatically. */
  position?: BattlePosition;
}

export type BattleArenaTerrain =
  | 'courtyard'
  | 'woodland'
  | 'cavern'
  | 'grassland'
  | 'snowfield'
  | 'shoreline'
  | 'glassShore'
  | 'desertRuins'
  | 'jadeForest'
  | 'boneCanopy'
  | 'floatingRuins'
  | 'mountainPass'
  | 'chasmLedge'
  | 'shugouChasm'
  | 'furnaceHall'
  | 'mine'
  | 'jadeMine'
  | 'tomb'
  | 'marsh'
  | 'bloodMire'
  | 'crystalPlane'
  | 'silkHall'
  | 'scorchedGround'
  | 'villageLane'
  | 'timberHall'
  | 'silkWorkshop'
  | 'mountainTerrace'
  | 'archiveFloor'
  | 'fallenStarRubble'
  | 'starstone'
  | 'goldenTerrace'
  | 'cityBrick'
  | 'receptionHall'
  | 'trainingSand'
  | 'roadsideDust'
  | 'outpostYard'
  | 'serviceAlley'
  | 'herbBeds'
  | 'dryScrub'
  | 'rootClearing'
  | 'petalGrove'
  | 'orchardSoil'
  | 'nestLedge'
  | 'highlandSlate'
  | 'shadowRavine'
  | 'redPass'
  | 'ashPass'
  | 'heatedRidge'
  | 'basaltRidge'
  | 'summitScree'
  | 'sulfurFlat'
  | 'wasteDunes'
  | 'excavationCamp'
  | 'ruinedMasonry'
  | 'oasisClay'
  | 'jadeLeafFloor'
  | 'jadeRuinFloor'
  | 'jadeResonance'
  | 'barrowEarth'
  | 'sealedVault'
  | 'cryptTiles'
  | 'caveDust'
  | 'templeSlate'
  | 'trialFloor'
  | 'forgeBrick'
  | 'alchemyTiles'
  | 'bronzeWorkshop'
  | 'driftingStone'
  | 'mechanismFloor'
  | 'spatialGlass'
  | 'qitherBed'
  | 'sinkholeRock'
  | 'springStone'
  | 'shadowClay'
  | 'cinderField'
  | 'lavaRock'
  | 'observatoryFloor'
  | 'jadeCourtyard'
  | 'inscribedForge'
  | 'crackedPlain'
  | 'redSand'
  | 'saltFlat'
  | 'desertShale'
  | 'buriedRoad'
  | 'ochreGravel'
  | 'blackSand'
  | 'windwornLimestone';

/** Count-triggered waves arrive in order as whole groups. An optional delay is their latest arrival. */
export type BattleWaveTrigger =
  | { delay: number; enemiesBelow?: number }
  | { delay?: never; enemiesBelow: number };

export interface BattleEncounter {
  /** Mission identity is captured with the replay, independent of later preparation changes. */
  sectRaid?: { id: string; realm: Realm; realmMode?: BattleRealmMode };
  worldShaping?: WorldShapingBattle;
  // Identity and description
  name: string;
  displayName?: Translatable;
  tooltip?: Translatable;
  description: Translatable;

  // Presentation
  background: string;
  location?: string;
  arena?: BattleArenaTerrain;
  music?: MusicName;

  // Battlefield
  width: number;
  depth: number;

  // Deployment rules
  deploymentArea: { x: number; y: number; width: number; depth: number };
  capacity: number;
  requirements?: ItemDesc[];

  // Enemies and reinforcements
  /** Automatically placed enemies enter along the opposite edge instead of deploying in formation. */
  enemyEntry?: 'farEdge';
  enemies: BattleEnemyPlacement[];
  /** Up to three treasures, ordered from the rear to the front edge. */
  treasures?: string[];
  waves?: (BattleWaveTrigger & { units: BattleEnemyPlacement[] })[];

  // Rewards
  rewards?: Partial<Record<BattleOutcome, BattleRewards>>;
}

/** Authored directly on an event's battle step. Enemy definitions use automatic placement. */
export interface EventBattleSetup extends Omit<
  BattleEncounter,
  | 'name'
  | 'displayName'
  | 'description'
  | 'background'
  | 'sectRaid'
  | 'worldShaping'
  | 'enemies'
  | 'waves'
  | 'arena'
  | 'width'
  | 'depth'
  | 'deploymentArea'
> {
  /** Temporary allied forces sampled once when the event battle is entered. */
  allies?: { count: number; pool: BattleUnitDefinition[] }[];
  /** Actual sect disciples, with at most this many allies one realm above the main force. */
  discipleDeployment?: { realm: Realm; higherRealmLimit?: number };
  arena: BattleArenaTerrain;
  enemies: (BattleUnitDefinition | BattleEnemySetup)[];
  waves?: (BattleWaveTrigger & {
    units: (BattleUnitDefinition | BattleEnemySetup)[];
  })[];
}

/** Runtime identity and presentation come from the owning quest and event step. */
export interface QuestBattleDefinition extends EventBattleSetup {
  id: string;
  title: Translatable;
  description: Translatable;
  trial: boolean;
  realm?: Realm;
  realmMode?: BattleRealmMode;
  days: number;
}

export interface BattleUnitResult {
  // Identity
  unitId: number;
  rosterUnitId?: string;
  name: Translatable;
  side: BattleSide;
  summoned?: boolean;

  // Outcome
  survived: boolean;
  consequence?: 'injured' | 'lost';

  // Statistics
  statistics: BattleStatistics;
  artStatistics?: Record<string, BattleStatistics>;
  damageTakenBySource?: Record<number, number>;
}

export interface BattleResult {
  // Outcome
  outcome: BattleOutcome;
  duration: number;

  // Rewards
  rewards: BattleRewards;

  // Report
  units: BattleUnitResult[];
}

/** Screen state. Pointer dragging, selection and result-dialog tabs stay local to the UI. */
export interface BattleState {
  // Identity and phase
  id: string;
  phase: BattlePhase;
  encounter: string;

  // Preparation
  roster: BattleRosterUnit[];
  formation: BattleFormation;

  // Simulation
  units: BattleUnit[];
  time: number;
  seed: number;

  // Playback
  paused: boolean;
  speed: number;

  // Results
  result?: BattleResult;
}
