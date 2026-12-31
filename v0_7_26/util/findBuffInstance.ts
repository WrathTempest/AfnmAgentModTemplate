import { Buff } from '../types/buff';

/**
 * A reference to a buff used only to locate its live instance: the name plus the
 * optional uniqueId.
 */
type BuffRef = Pick<Buff, 'name' | 'uniqueId'>;

/**
 * True when `candidate` is the live instance referred to by `ref`.
 *
 * When `ref` has a uniqueId (allowMultipleInstances buffs, or any buff created
 * through createBuff where uniqueId defaults to the name), match on uniqueId
 * alone. When `ref` has NO uniqueId (passive buffs assigned directly to an
 * entity, horde "Ally N" buffs, etc.), match by name AND require the candidate
 * to also be uniqueId-less.
 *
 * The uniqueId-less guard is the important part: a plain `uniqueId === uniqueId`
 * comparison resolves `undefined === undefined` to the FIRST uniqueId-less buff
 * in the array rather than the intended one, silently running/mutating the wrong
 * buff. Every buff-instance lookup must go through here to avoid reintroducing
 * that bug.
 */
export const isSameBuffInstance = (candidate: BuffRef, ref: BuffRef): boolean =>
  ref.uniqueId !== undefined
    ? candidate.uniqueId === ref.uniqueId
    : candidate.uniqueId === undefined && candidate.name === ref.name;

/** Finds the live instance referred to by `ref` within `buffs`. */
export const findBuffInstance = <T extends BuffRef>(buffs: T[], ref: BuffRef): T | undefined =>
  buffs.find((b) => isSameBuffInstance(b, ref));
