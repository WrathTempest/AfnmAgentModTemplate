export const outerMaleSectDiscipleActor = 'sectRosterActor:outerDisciple:male';
export const outerFemaleSectDiscipleActor = 'sectRosterActor:outerDisciple:female';
export const innerMaleSectDiscipleActor = 'sectRosterActor:innerDisciple:male';
export const innerFemaleSectDiscipleActor = 'sectRosterActor:innerDisciple:female';
export const coreMaleSectDiscipleActor = 'sectRosterActor:coreDisciple:male';
export const coreFemaleSectDiscipleActor = 'sectRosterActor:coreDisciple:female';
/** Resolved from the upcoming battle's assigned reserve when the disciple speaks. */
export const battlePartyDiscipleActor = 'battlePartyDisciple';

export type SectEventDiscipleActor =
  | typeof outerMaleSectDiscipleActor
  | typeof outerFemaleSectDiscipleActor
  | typeof innerMaleSectDiscipleActor
  | typeof innerFemaleSectDiscipleActor
  | typeof coreMaleSectDiscipleActor
  | typeof coreFemaleSectDiscipleActor;

export const sectEventDiscipleActors: readonly SectEventDiscipleActor[] = [
  outerMaleSectDiscipleActor,
  outerFemaleSectDiscipleActor,
  innerMaleSectDiscipleActor,
  innerFemaleSectDiscipleActor,
  coreMaleSectDiscipleActor,
  coreFemaleSectDiscipleActor,
];
