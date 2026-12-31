import { BreakthroughState, FigmentUpgrades } from './breakthrough';
import { PhysicalStatistic } from './stat';
import { KnownTechnique } from './technique';
import { StoredStance, StoredStyle, AutoUseLoadout } from './entity';
import { TechniqueElement } from './element';
import { ItemDesc } from './item';

/**
 * Custom combat image filenames for one entity (locally stored, not base64).
 * Shared shape for both the player's own submission images and a companion
 * lifeform's, since both resolve through the same customImages/EntityImage
 * pose-slot system and travel through the same approval flow.
 */
export interface SubmissionImages {
  idle?: string;
  hit?: string;
  support?: string;
  defensive?: string;
  utility?: string;
  offensive?: string;
  aggressive?: string;
}

/**
 * Optional combat modifiers chosen by the submitter when posting a challenge seal.
 * Applied symmetrically to both sides when the challenge is accepted.
 */
export interface ChallengeModifiers {
  /** Number of grace period rounds both sides get damage reduction at the start of combat (0 or undefined = no grace period). */
  gracePeriodRounds?: number;
  /** Restrict both sides to a single technique school — all other schools are disabled (null or undefined = no restriction). */
  schoolVow?: TechniqueElement | null;
  /** Disable auto-use items (pills/concoctions) for both sides. */
  disableItems?: boolean;
  /** Disable qi droplets for both sides — techniques with droplet costs cannot be used. */
  disableDroplets?: boolean;
  /** Both sides gain 1 stack of Shadow Sickness at the start of each round. */
  shadowSickness?: boolean;
}

export interface SubmittedEquipment {
  clothing: string | ItemDesc | undefined;
  mount: string | ItemDesc | undefined;
  talismans: (string | ItemDesc | undefined)[];
  artefacts: (string | ItemDesc | undefined)[];
}

/**
 * The part of a player's style a fighter is rebuilt from: the stances and the
 * conditional cycles that drive stance selection. The style's name, id and
 * loadout links are the player's own bookkeeping and mean nothing to a
 * reconstructed opponent.
 */
export type BuildStyle = Pick<StoredStyle, 'stances' | 'conditionalCycles'>;

/** The part of an auto-use loadout a fighter is rebuilt from: the slots themselves. */
export type BuildAutoUse = Pick<AutoUseLoadout, 'slots'>;

/**
 * Serialisable representation of a player build, ready to send to the server.
 * Stored temporarily in GameEventState.pendingBuildSubmission until dispatched.
 *
 * Stat normalisation:
 *   physicalStatRelativeRatios — each stat's share of the player's total
 *   physical stat pool (all values sum to 1.0). The client rebuild distributes
 *   the realm's available physical-stat budget according to these ratios,
 *   so modded absolute values never inflate the NPC.
 */
export interface NormalizedBuildSubmission {
  /** Game version that produced the submission. */
  version: string;
  /** Stable per-save UUID that identifies the submitting player. */
  playerId: string;
  /** Player-chosen display name for the board entry. */
  displayName: string;
  realm: string;
  realmProgress: string;
  /**
   * Relative distribution of physical stats.  Each value is the fraction of
   * the player's *total* physical stat pool allocated to that stat
   * (values sum to 1.0 across all six stats).
   */
  physicalStatRelativeRatios: Record<PhysicalStatistic, number>;
  /** Raw battlesense value. */
  battlesense: number;
  /** All techniques known by the player at time of submission. */
  knownTechniques: KnownTechnique[];
  /** The active style at time of submission, or null. */
  currentStyle: StoredStyle | null;
  /** Equipment item names at time of submission. */
  equipment: SubmittedEquipment;
  submittedAt: string;
  /** Player sex — used to select the appropriate default NPC sprite when images are not yet approved. */
  sex?: string;
  /** Stable base-game, legacy, or mod appearance identifier. */
  imageId?: string;
  /** @deprecated Legacy submissions only. New builds use `imageId`. */
  imageIndex?: number;
  /** Background IDs — resolved via backgroundMap at roster load time. */
  background: string[];
  /** Destiny IDs — resolved via destiniesMap for combat stat bonuses. */
  destiny?: string[];
  /** Names of consumed stat pills — resolved via itemMap for permanent rawStats bonuses. */
  consumedStatPills?: string[];
  /** Full breakthrough state — used for condensation art, pillar shards, figments, etc. */
  breakthrough: BreakthroughState;
  /** Technique affinities — used to apply the player's affinity multipliers in combat. */
  affinities?: Partial<Record<string, number>>;
  /** Pills per round from socialStats — applied directly to the combat entity. */
  pillsPerRound?: number;
  /** Qi droplets at time of submission — applied directly to the combat entity. */
  qiDroplets?: number;
  /**
   * Custom combat image filenames (locally stored, not base64).
   * Resolved to base64 before submission by the useBuildSubmission hook.
   */
  customImages?: SubmissionImages;
  /** Optional combat modifiers chosen by the submitter, applied symmetrically to both sides. */
  combatModifiers?: ChallengeModifiers;
  /** Active auto-use item loadout at time of submission, applied as conditional pills during challenge fights. */
  currentAutoUseLoadout?: AutoUseLoadout;
  /** Manifested figment (lifeform companion) at time of submission, added as a party member during challenge fights. */
  lifeform?: {
    primarySpecies: string;
    secondarySpecies: string;
    /** Display name (custom or auto-generated). */
    name?: string;
    stances: StoredStance[];
    currentStyle?: StoredStyle;
    /** Per-essence tier assignments for this figment. */
    assignedTiers?: Record<string, number>;
    /** Global figment-upgrade pool active at submission time, applied to the reconstructed companion. */
    upgrades?: FigmentUpgrades;
    /**
     * Custom combat image filenames for the figment (locally stored, not
     * base64). Resolved to base64 before submission and carried through the
     * same approval flow as the player's own customImages.
     */
    customImages?: SubmissionImages;
  };
}
