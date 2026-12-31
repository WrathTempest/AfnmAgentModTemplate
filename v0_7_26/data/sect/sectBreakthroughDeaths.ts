import type { Realm } from '../../types/realm';
import type { TranslatableString } from '../../types/translatable';
import { tr } from '../../util/translation';

/** Fatal attempts grouped by the realm the disciple was trying to enter. */
export const sectBreakthroughDeaths: Partial<Record<Realm, readonly TranslatableString[]>> = {
  bodyForging: [
    tr(
      '{name} died during True Awakening when their body could not endure the first influx of qi.',
    ),
    tr(
      "The True Awakening Pill began reshaping {name}'s body, but their breathing stopped before the change was complete.",
    ),
    tr('{name} did not survive the awakening of their soul to qi.'),
    tr(
      "Qi entered {name}'s flesh during True Awakening and fatally tore through tissue that had yet to adapt.",
    ),
    tr("{name}'s heart failed while the True Awakening Pill remade their mortal body."),
    tr('The first surge of qi killed {name} before their body could adapt to contain it.'),
    tr('{name} died with the True Awakening Pill still transforming their flesh.'),
    tr("The changes to {name}'s body outpaced its ability to sustain life during True Awakening."),
    tr(
      "{name}'s attempt at True Awakening ended in death when the qi entering their body broke free of their control.",
    ),
    tr(
      "The True Awakening Pill took effect, but {name}'s soul could not withstand the transformation.",
    ),
    tr(
      '{name} survived the first changes of True Awakening, then died as qi spread through their body.',
    ),
    tr('{name} died as their mortal flesh gave way under the strain of accepting qi.'),
    tr("True Awakening stopped {name}'s heart before the transformation was complete."),
    tr('{name} died before the True Awakening Pill could finish preparing their body for qi.'),
    tr(
      'The qi drawn into {name} during True Awakening destroyed their body faster than it could change.',
    ),
    tr("{name}'s attempt to awaken their cultivation ended in a fatal rupture of flesh."),
    tr('{name} lost control of the qi entering their body and did not survive True Awakening.'),
    tr('The transformation of body and soul proved fatal for {name} during True Awakening.'),
    tr("{name}'s breathing failed as the awakening qi reached deeper into their flesh."),
    tr("The sect recorded {name}'s death after True Awakening left their body unable to hold qi."),
  ],
  meridianOpening: [
    tr(
      '{name} died during a forging when the primer burned through tissue beyond the chosen body part.',
    ),
    tr("The heat from {name}'s primer spread into their chest and stopped their heart."),
    tr(
      '{name} lost control of the infusion reagent while reforging their flesh and died from the resulting burns.',
    ),
    tr('{name} died when the qi released during a forging ruptured the surrounding blood vessels.'),
    tr(
      "The primer destroyed {name}'s chosen body part faster than the infusion could rebuild it. The injuries proved fatal.",
    ),
    tr('{name} died after the heat of a forging spread from their meridians into their organs.'),
    tr(
      "{name}'s infusion failed to stabilise the tissue being reforged, and the bleeding proved fatal.",
    ),
    tr(
      "A surge of qi tore through {name}'s chest while they were reforging their dantian, killing them.",
    ),
    tr('{name} died when the primer continued burning after the chosen body part had broken down.'),
    tr('{name} lost control of the qi sustaining a forging and suffered fatal internal injuries.'),
    tr(
      'The infusion rebuilt part of the tissue destroyed during a forging, but {name} died before it could finish.',
    ),
    tr("{name}'s breathing stopped as the heat from a forging burned through their lungs."),
    tr("The qi released by a failed infusion fatally ruptured several of {name}'s organs."),
    tr('{name} died after the primer burned through the muscles they were trying to reforge.'),
    tr('A forging left {name} with internal bleeding that the sect healers could not stop.'),
    tr("{name}'s dantian ruptured during forging, releasing a fatal surge of qi into their body."),
    tr('{name} died when partly rebuilt meridians split under the pressure of the remaining qi.'),
    tr(
      "The infusion reagent dispersed while {name}'s primer was still active, leaving fatal burns around the chosen body part.",
    ),
    tr(
      '{name} completed the rebuilding of a chosen body part but died from injuries sustained during the forging.',
    ),
    tr(
      '{name} died during a forging when the destruction spread beyond the tissue their infusion could restore.',
    ),
  ],
  qiCondensation: [
    tr('{name} died when qi released from an opened meridian tore through the surrounding tissue.'),
    tr("The opening of a greater meridian overwhelmed {name}'s control and stopped their heart."),
    tr(
      '{name} forced open a blocked meridian and died when the escaping qi tore through their body.',
    ),
    tr("{name}'s meridian opening ended in a fatal rupture they could not contain."),
    tr("Qi backed up behind a partly opened channel in {name}'s body and caused a fatal injury."),
    tr(
      '{name} died while trying to direct newly released qi through an unfinished meridian route.',
    ),
    tr(
      "The flow from an opened meridian struck a closed passage in {name}'s body with fatal force.",
    ),
    tr(
      "{name}'s greater meridians opened unevenly, leaving a fatal surge of qi trapped in their chest.",
    ),
    tr(
      '{name} died as several newly opened channels released their qi together, overwhelming their control.',
    ),
    tr(
      "A damaged meridian gave way during {name}'s attempt, sending a fatal surge of qi through their vital organs.",
    ),
    tr('{name} died before they could steady the flow through a newly opened greater meridian.'),
    tr(
      "The pressure in {name}'s unopened channels rose until the damage to their body proved fatal.",
    ),
    tr(
      "{name}'s attempt to clear the remaining meridian blockages ended in fatal internal damage.",
    ),
    tr("Released qi fatally ruptured {name}'s meridians before a stable flow could form."),
    tr('{name} opened a channel they could not keep stable and died from the escaping qi.'),
    tr(
      "{name}'s circulation faltered during meridian opening, concentrating qi around their heart until it stopped.",
    ),
    tr(
      "The last blockage held while qi continued to build in {name}'s body, causing a fatal rupture.",
    ),
    tr('{name} could not redirect the qi freed by a greater meridian and died during the attempt.'),
    tr("{name}'s meridians suffered a fatal chain of ruptures as the newly released qi spread."),
    tr(
      "The sect recorded {name}'s death after an opened meridian failed to carry its first full flow of qi.",
    ),
  ],
  coreFormation: [
    tr('{name} died when the qi gathered for condensation broke loose inside their body.'),
    tr(
      "{name}'s first condensed droplets scattered under pressure, releasing more qi than their body could survive.",
    ),
    tr(
      '{name} died when their condensation art slipped from their control as gathered qi began to take liquid form.',
    ),
    tr('{name} drew qi together too quickly and died when the forming droplets burst apart.'),
    tr(
      "{name}'s attempt ended in death when dense qi escaped the pattern laid down by their condensation art.",
    ),
    tr(
      'The qi {name} had gathered would not remain condensed, and its sudden release proved fatal.',
    ),
    tr(
      '{name} died after losing control of the growing droplets before a stable foundation could form.',
    ),
    tr("A lapse in {name}'s condensation art let concentrated qi fatally rupture their meridians."),
    tr(
      '{name} died while trying to hold unstable droplets together with an already strained flow of qi.',
    ),
    tr(
      "The gathered qi condensed unevenly in {name}'s body, creating fatal pressure they could not release.",
    ),
    tr(
      '{name} sustained fatal injuries when the qi feeding their condensation reversed through their channels.',
    ),
    tr(
      "{name}'s droplets formed, then broke apart in a fatal discharge before they could bring them under control.",
    ),
    tr('{name} died when the condensation attempt left them unable to circulate the remaining qi.'),
    tr(
      '{name} could not sustain the pattern of their art once the qi began to condense and died from the backlash.',
    ),
    tr(
      "Concentrated qi escaped {name}'s control during the final part of the condensation attempt, causing fatal injuries.",
    ),
    tr('{name} died after trying to draw more qi into droplets that were already unstable.'),
    tr('The droplets {name} had formed dispersed into a fatal surge of qi.'),
    tr(
      "{name}'s control failed where the gathered qi was densest, ending the condensation attempt in death.",
    ),
    tr(
      '{name} died with their condensation incomplete and the gathered qi trapped inside their body.',
    ),
    tr(
      "The sect recorded {name}'s death after their condensation art failed to contain the qi they had gathered.",
    ),
  ],
  pillarCreation: [
    tr(
      '{name} died when their compressed core destabilised as they began preparing it for growth.',
    ),
    tr(
      "Nine compressions had prepared {name}'s core, but its fracture at the next threshold killed them.",
    ),
    tr(
      '{name} could not stabilise the compressed seed within their soul and died during the attempt.',
    ),
    tr(
      "{name}'s core released a fatal surge of stored qi before a stable foundation for further growth could form.",
    ),
    tr("The attempt to develop {name}'s compressed core ended in a fatal injury to the soul."),
    tr('{name} died as the qi held through nine compressions broke free of their core.'),
    tr(
      "{name}'s core withstood compression, but nurturing it beyond that state caused a collapse that killed them.",
    ),
    tr(
      "The compressed seed in {name}'s soul split, killing them before it could support further development.",
    ),
    tr('{name} lost control of the core they had prepared across nine altars and did not survive.'),
    tr(
      "{name}'s attempt to stabilise their core for its next stage ended with its collapse and their death.",
    ),
    tr(
      "The qi gathered in {name}'s core destroyed their soul as the compressed foundation began to change.",
    ),
    tr('{name} died before they could steady the first changes in their fully compressed core.'),
    tr(
      '{name} died when their core became unstable during the transition from compression to growth.',
    ),
    tr(
      "The foundation within {name}'s soul failed under the strain of the attempted advancement, killing them.",
    ),
    tr(
      '{name} died trying to contain the qi escaping their compressed core during the transition.',
    ),
    tr(
      '{name} survived nine compressions but died when their core failed at the following threshold.',
    ),
    tr('{name} died while trying to prevent their prepared core from breaking apart.'),
    tr(
      "The compressed core destroyed {name}'s soul as they attempted to establish the basis for a pillar.",
    ),
    tr(
      "{name}'s attempt to nurture the compressed seed ended in death before it could settle into a stable state.",
    ),
    tr(
      "The sect recorded {name}'s death after the foundation formed by nine compressions gave way.",
    ),
  ],
  lifeFlourishing: [
    tr("{name} died when the pillar within their soul failed under the firmament's assault."),
    tr(
      "{name}'s pillar fractured at the threshold of a living inner world, fatally damaging their soul.",
    ),
    tr(
      "The firmament's assault broke through {name}'s inner pillar and killed them before they could stabilise it.",
    ),
    tr('{name} died when their pillar shifted under the strain of the attempted breakthrough.'),
    tr(
      'The pillar {name} had built from their core collapsed during the attempt to support a new reality, destroying their soul.',
    ),
    tr('{name} died as damage to their inner pillar spread through the soul around it.'),
    tr(
      "{name}'s preparations did not hold against the firmament's assault, and the collapse of their pillar killed them.",
    ),
    tr("The attempted advancement exposed a weakness in {name}'s pillar that proved fatal."),
    tr('{name} died before the pillar in their soul could bear the demands of the new realm.'),
    tr(
      "The firmament's assault struck {name}'s inner foundation until it collapsed and destroyed their soul.",
    ),
    tr(
      "{name}'s pillar held through the first strain of the breakthrough, then collapsed with fatal force.",
    ),
    tr(
      "{name} lost control of the structure within their soul and died as the firmament's assault intensified.",
    ),
    tr(
      "The new reality could not take hold on {name}'s damaged pillar, and the failure destroyed their soul.",
    ),
    tr('{name} died while trying to repair fractures in the pillar under assault.'),
    tr("{name}'s soul could not survive the collapse of the pillar built within it."),
    tr(
      "The foundation for {name}'s inner world gave way, killing them before the breakthrough was complete.",
    ),
    tr(
      "{name}'s pillar buckled under the pressure of crossing the threshold, tearing their soul apart.",
    ),
    tr("The firmament's assault destroyed {name}'s soul through a break in their inner pillar."),
    tr(
      '{name} could not stabilise the pillar quickly enough to survive the attempted advancement.',
    ),
    tr(
      "The sect recorded {name}'s death after their inner pillar failed to support the emerging reality.",
    ),
  ],
};
