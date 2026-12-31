import { KnownTechnique } from '../../types/technique';
import { StoredStance, StoredStyle, AutoUseLoadout } from '../../types/entity';
import { SubmittedEquipment, ChallengeModifiers, SubmissionImages } from '../../types/buildSubmission';
import { BreakthroughState, FigmentUpgrades } from '../../types/breakthrough';

/**
 * The full build data returned by the server's roster endpoint.
 * Mirrors NormalizedBuildSubmission minus playerId (privacy) and internal
 * server fields. All fields are used for runtime NPC construction.
 */
export interface ServerRosterEntry {
  /** Firestore document ID, used to report results and look up win/loss records. */
  id?: string;
  /** Set by soft-delete. Tombstone entries appear in delta responses so clients can purge them. */
  deleted?: boolean;
  displayName: string;
  realm: string;
  realmProgress: string;
  knownTechniques: KnownTechnique[];
  currentStyle: StoredStyle | null;
  equipment: SubmittedEquipment;
  /** Player sex, used to select the default sprite when images are not yet approved. */
  sex?: string | null;
  /** Stable appearance ID used when no approved custom images exist. */
  imageId?: string | null;
  /** @deprecated Legacy portrait index used by older submissions. */
  imageIndex?: number | null;
  /** Background IDs, resolved via backgroundMap at runtime for stat bonuses. */
  background?: string[];
  /** Full breakthrough state, used for condensation art, pillar shards, figments, etc. */
  breakthrough?: BreakthroughState;
  /** Physical stat distribution as fractions of total pool, used to reconstruct HP/power/etc. */
  physicalStatRelativeRatios?: Record<string, number> | null;
  /** Battlesense social stat, used for stance-selection bonus. */
  battlesense?: number;
  /** Destiny IDs, resolved for combat stat bonuses. */
  destiny?: string[];
  /** Names of consumed stat pills, resolved for permanent rawStats bonuses. */
  consumedStatPills?: string[];
  /** Technique affinities, used to apply the player's affinity multipliers in combat. */
  affinities?: Partial<Record<string, number>> | null;
  /** Pills usable per combat round, applied directly to the combat entity. */
  pillsPerRound?: number;
  /** Qi droplets available at combat start. */
  qiDroplets?: number;
  /** SHA-256 hash of the submitting player's ID, safe to expose, used for ownership display. */
  playerIdHash?: string;
  /**
   * Legacy: base64 data URLs or Firebase Storage URLs embedded directly in the
   * roster. Newer responses omit this in favour of `approvedImageHashes`, but
   * older cached/baked entries may still carry it, so it is still honoured.
   */
  approvedImageUrls?: SubmissionImages | null;
  /**
   * Per-slot SHA-256 content hashes of the approved images. The client fetches
   * each hash once from `/api/builds/images/:hash`, caches it by hash, and
   * resolves it to a local `customimg://` URL. Replaces inlining the images.
   */
  approvedImageHashes?: SubmissionImages | null;
  /** Optional combat modifiers chosen by the submitter, applied symmetrically to both sides. */
  combatModifiers?: ChallengeModifiers;
  /** Active auto-use item loadout at time of submission. */
  currentAutoUseLoadout?: AutoUseLoadout;
  /** Manifested figment at time of submission, added as a party member during challenge fights. */
  lifeform?: {
    primarySpecies: string;
    secondarySpecies: string;
    name?: string;
    stances: StoredStance[];
    currentStyle?: StoredStyle;
    /** Per-essence tier assignments for this figment. */
    assignedTiers?: Record<string, number>;
    /** Global figment-upgrade pool active at submission time, applied to the reconstructed companion. */
    upgrades?: FigmentUpgrades;
    /** Per-slot SHA-256 content hashes of the companion's approved images, resolved and stored the same way as the player's. */
    approvedImageHashes?: SubmissionImages | null;
    /** Renderable URLs resolved client-side from approvedImageHashes (customimg:// once cached, else the hash endpoint). */
    approvedImageUrls?: SubmissionImages | null;
  };
}
