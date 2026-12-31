import Prando from 'prando';
import { cloneDeep, omit } from 'lodash';

import { EnemyEntity } from '../../types/entity';
import { generateChineseName } from '../../util/generateChineseName';
import { fighterSpriteKeys, pickFighterSprite } from './genericFighterSprites';
import { tournamentConfig } from './configs';
import {
  applyTournamentGuidanceBuild,
  createOpenGuidanceDraw,
  fighterSchool,
  GuidanceStyleDraw,
} from '../guidance/guidanceLibrary';
import { techniqueElements } from '../../types/element';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';

/**
 * The NPC field drawn from a tournament's authored roster, reserving one player slot.
 *
 * Derived from the tournament's id and a seed rather than stored. Every fighter is
 * a whole EnemyEntity, so a stored field wrote megabytes of stances and techniques
 * into the save and had to be deep-compared on every save tick; a seed is a number.
 * The draw is a single seeded RNG stream, so the same id and seed always produce the
 * same field, fighter for fighter, name for name.
 *
 * Drawn fighters use community styles, except in Body Forging where Guidance
 * missions are unavailable. Their names and images are generated separately.
 *
 * `characterFighters` are the named cast entered into this bracket. They are built
 * from live game state (a character's stats move with their relationship), so they
 * are seeded in and stored with the tournament rather than derived. They take slots
 * in the drawn field rather than being drawn into it, so each stands exactly once,
 * under her own name and portrait, however many of them there are.
 */

/** Legacy cards are 64-entrant brackets, with one slot occupied by the player. */
const DEFAULT_NPC_ENTRANT_COUNT = 63;

/**
 * One derived field, kept for as long as the tournament that asked for it is live.
 * A session runs one tournament at a time and the bracket reads the field on every
 * render, so re-deriving per read would clone 63 builds each time. Keyed by id and
 * seed: the character fighters are fixed when the tournament starts, so they cannot
 * change under a key that stays the same.
 */
let cached: { key: string; field: EnemyEntity[] } | undefined;

/** Everything the draw needs, as stored on the tournament slice. */
export interface TournamentEntrantsSeed {
  tournamentId?: string;
  seed?: number;
  /** Cast members entered into this bracket, built from live state at seeding. */
  characterFighters?: EnemyEntity[];
}

const NO_ENTRANTS: EnemyEntity[] = [];

/** Tournament combatants need a full stance for every slot their realm allows. */
export function hasValidTournamentStanceLengths(fighter: EnemyEntity): boolean {
  const expectedLength = getTechniqueSlots(fighter.realm);
  return (
    fighter.stances.length > 0 &&
    fighter.stances.every((stance) => stance.techniques.length === expectedLength)
  );
}

function drawEntrants(
  tournamentId: string,
  seed: number,
  characterFighters: EnemyEntity[],
): EnemyEntity[] {
  const config = tournamentConfig(tournamentId);
  if (!config) return NO_ENTRANTS;
  const validCharacterFighters = characterFighters.filter(hasValidTournamentStanceLengths);
  if (config.rosterOnly) return validCharacterFighters;

  const roster = config.roster().filter(hasValidTournamentStanceLengths);
  if (roster.length === 0 && validCharacterFighters.length === 0) return NO_ENTRANTS;

  const rng = new Prando(seed);
  const guidanceSeed = `${tournamentId}:${seed}`;
  const guidanceDraw = new GuidanceStyleDraw(guidanceSeed);
  const disabledSchools = techniqueElements.filter((school) =>
    config.participantBuffs?.some((buff) => (buff.stats?.[`${school}Disabled`]?.value ?? 0) > 0),
  );
  const pickBuild =
    !disabledSchools.length && config.roundKinds !== 'crafting'
      ? createOpenGuidanceDraw(config.realm, guidanceSeed)
      : (fighter: EnemyEntity) => {
          const school = fighterSchool(fighter);
          return school ? guidanceDraw.pick(fighter.realm, school, disabledSchools) : undefined;
        };
  const npcEntrantCount = Math.max(1, (config.entrantCount ?? DEFAULT_NPC_ENTRANT_COUNT + 1) - 1);
  // The named cast are never drawn. Every drawn fighter is renamed and given a
  // generic sprite, which would put a character the player knows on the sand under
  // a stranger's name and face, or enter her twice, or leave her out of her own card.
  const drawable = roster.filter((fighter) => fighter.name !== config.guaranteedWinner);
  const field: EnemyEntity[] = [];

  // `drawable.length > 0` guards a roster of nothing but the guaranteed winner:
  // rather than reading drawable[-1] and crashing on `chosen.name`, the field
  // simply comes up short.
  for (let i = 0; i < npcEntrantCount && drawable.length > 0; i++) {
    const chosen = drawable[rng.nextInt(0, drawable.length - 1)];

    const guided = applyTournamentGuidanceBuild(chosen, pickBuild(chosen));
    if (!guided || !hasValidTournamentStanceLengths(guided)) continue;
    const fighter = cloneDeep(guided);
    const sex = rng.next() > 0.5 ? 'male' : 'female';
    const { forename, surname } = generateChineseName(sex, rng);
    // Surname-first, matching the authored tournament cast (e.g. "Chen Ruyi").
    const displayName = `${surname} ${forename}`;
    // Entity name is an identity key; a random suffix keeps every drawn fighter
    // unique even when two share a display name.
    const name = `tournament_${tournamentId}_${surname}_${rng.nextInt(0, 1_000_000_000)}`;
    const sprite = pickFighterSprite(sex, rng);

    field.push({
      ...omit(fighter, fighterSpriteKeys),
      ...sprite,
      name,
      displayName,
    });
  }

  // The named cast stand in the field as themselves, carrying their own name, their
  // own portrait and the stats they were built from. They take the slots at the far
  // end of the field, which is the half of the bracket the player is furthest from,
  // so a rival is met late rather than in the opening round. The seeded champion
  // takes the very last of those slots.
  const champion =
    validCharacterFighters.find((fighter) => fighter.name === config.guaranteedWinner) ??
    roster.find((fighter) => fighter.name === config.guaranteedWinner);
  const named = [
    ...validCharacterFighters.filter((fighter) => fighter.name !== champion?.name),
    ...(champion ? [champion] : []),
  ];

  // Keep the seeded champion at the end even when the named cast fills the bracket.
  const enteredNamed = named.slice(-npcEntrantCount);
  if (field.length === 0) return enteredNamed.length > 0 ? enteredNamed : NO_ENTRANTS;

  enteredNamed.forEach((fighter, index) => {
    const slot = field.length - enteredNamed.length + index;
    if (slot >= 0) field[slot] = fighter;
  });

  return field;
}

/**
 * The tournament's field. Same id and seed, same field: this may be called from a
 * render, a reducer or the bracket cascade and every one of them sees the same
 * fighters, in the same order, as the same objects.
 */
export function tournamentEntrants(input: TournamentEntrantsSeed | undefined): EnemyEntity[] {
  if (!input?.tournamentId || input.seed === undefined) return NO_ENTRANTS;

  const key = `${input.tournamentId}:${input.seed}`;
  if (cached?.key === key) return cached.field;

  const field = drawEntrants(input.tournamentId, input.seed, input.characterFighters ?? []);
  cached = { key, field };
  return field;
}

/**
 * The fighter generated under this id, or undefined for the player's own slot (a
 * match's first slot carries no id when the player holds it) and for an id the
 * field does not contain.
 */
export function entrant(field: EnemyEntity[], id: string | undefined): EnemyEntity | undefined {
  if (id === undefined) return undefined;
  return field.find((fighter) => fighter.name === id);
}

/** Drops the derived field. Called when a tournament ends. */
export function clearTournamentEntrants(): void {
  cached = undefined;
}
