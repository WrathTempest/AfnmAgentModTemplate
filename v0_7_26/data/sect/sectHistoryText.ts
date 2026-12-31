import type { TranslatableString } from '../../types/translatable';
import { tr } from '../../util/translation';

// Chronicle reports, not witnessed scenes. Keep named characters' story causes separate
// from these simulated incidents. Sources: lore/population.md, geography.md, factions.md,
// formations.md, and the promotion tournament chatter.
export const sectHistoryText = {
  inducted: [
    tr(
      '{name} earned an Outer Disciple place after arriving in search of instruction beyond the limits of a village manual.',
    ),
    tr('A place opened in the training roster, and {name} passed the assessment to fill it.'),
    tr(
      '{name} joined as an Outer Disciple to learn safer cultivation methods after a difficult attempt at training alone.',
    ),
    tr(
      'After saving enough to leave their village, {name} reached the annual intake and earned admission as an Outer Disciple.',
    ),
    tr(
      "{name} sought access to the sect's crafting instruction and passed the assessment for an Outer Disciple place.",
    ),
    tr(
      '{name} joined the Outer Disciples after a travelling cultivator recommended formal instruction.',
    ),
    tr(
      'The dense qi of the nine mountains drew {name} to the intake, where they qualified as an Outer Disciple.',
    ),
    tr(
      '{name} secured an Outer Disciple place after a family pooled its savings to support the application.',
    ),
    tr(
      '{name} passed the intake assessment after months spent practising the same foundation exercises at home.',
    ),
    tr(
      'A desire to learn several technique schools brought {name} to the sect. The examiners approved their admission.',
    ),
    tr('{name} earned an Outer Disciple place after training between shifts on a caravan route.'),
    tr('With room available for another student, the sect accepted {name} after examination.'),
    tr(
      '{name} entered the Outer Disciples seeking the resources to push past a cultivation bottleneck.',
    ),
    tr(
      'A cultivator who had helped defend their village directed {name} to the sect, where they passed the intake.',
    ),
    tr(
      '{name} earned admission as an Outer Disciple after preparing for the assessment with other applicants.',
    ),
    tr('{name} joined the Outer Disciples to study pill crafting alongside cultivation.'),
    tr(
      '{name} sought a reliable teacher after years of scattered advice and qualified for an Outer Disciple place.',
    ),
    tr(
      'The prospect of access to the Recipe Library brought {name} to the intake, which they passed.',
    ),
    tr(
      '{name} earned an Outer Disciple place after setting aside paid work to prepare for the examination.',
    ),
    tr(
      '{name} passed the intake assessment and joined the Outer Disciples to train among fellow cultivators.',
    ),
  ],
  rankAdvanced: [
    tr(
      '{name} finished {standing} in the {tournament} and earned promotion to {rank}. Disciples returned to the lesson courts to practise exchanges they had seen in the bracket.',
    ),
    tr(
      'The {tournament} placed {name} {standing}, securing promotion to {rank}. Instructors carried their bout notes back to the training courts.',
    ),
    tr(
      '{name} finished {standing} in the {tournament} and advanced to {rank}. Their cohort crowded around the posted results before returning to duty.',
    ),
    tr(
      "After finishing {standing} in the {tournament}, {name} advanced to {rank}. The next lessons included a review of the bracket's opening exchanges.",
    ),
    tr(
      '{name} earned promotion to {rank} by finishing {standing} in the {tournament}. Disciples leaving the grounds compared the stances their own instructors had taught them.',
    ),
    tr(
      'The {tournament} ended with {name} {standing} and promoted to {rank}. Those heading back to mine duty stopped to read the final standings.',
    ),
    tr(
      '{name} secured promotion to {rank} by finishing {standing} in the {tournament}. The duty roster gained another disciple available for harder assignments.',
    ),
    tr(
      "{name} placed {standing} in the {tournament}, earning promotion to {rank}. Training partners gathered at the results board to find one another's names.",
    ),
    tr(
      'A finish {standing} in the {tournament} brought {name} into the {rank} roster. Instructors stayed behind to discuss the bouts with their students.',
    ),
    tr(
      '{name} advanced to {rank} after finishing {standing} in the {tournament}. Disciples still waiting for their own chance watched the promoted cohort leave the grounds.',
    ),
    tr(
      'The sect promoted {name} to {rank} for finishing {standing} in the {tournament}. The final standings passed from hand to hand in the dormitories that evening.',
    ),
    tr(
      '{name} finished {standing} in the {tournament} to claim promotion to {rank}. Their fellow disciples returned to drills with fresh questions about the techniques used in the bracket.',
    ),
    tr(
      '{name} joined the {rank} roster after finishing {standing} in the {tournament}. Work details returning from assignments stopped to check who had advanced.',
    ),
    tr(
      "{name} finished {standing} in the {tournament}, earning promotion to {rank}. The elders' notes included lapses in control as well as successful exchanges.",
    ),
    tr(
      '{name} earned promotion to {rank} by placing {standing} in the {tournament}. The lesson courts filled again as spectators returned to their own training.',
    ),
    tr(
      '{name} finished {standing} in the {tournament} and entered the {rank} roster. Younger disciples studied the bracket before asking instructors how to prepare for their own entry.',
    ),
    tr(
      "Promotion to {rank} followed {name}'s finish {standing} in the {tournament}. Disciples assigned elsewhere during the bouts borrowed copies of the standings.",
    ),
    tr(
      '{name} claimed promotion to {rank} with a finish {standing} in the {tournament}. In the dormitories, training partners compared the results against their predictions.',
    ),
    tr(
      '{name} finished {standing} in the {tournament}, securing promotion to {rank}. Instructors used the following practice session to revisit mistakes from the bouts.',
    ),
    tr(
      'The sect recorded {name} {standing} in the {tournament} and promoted them to {rank}. Discussion of the bracket continued among disciples queuing for their next assignments.',
    ),
  ],
  realmAdvanced: [
    tr(
      '{name} reached {to} from {from} after setting aside extra cultivation time between assignments.',
    ),
    tr('A correction to their breathing rhythm helped {name} advance from {from} to {to}.'),
    tr('{name} advanced from {from} to {to} after bringing accumulated qi under control.'),
    tr('{name} reached {to} from {from} after spending saved sect favour on cultivation supplies.'),
    tr(
      '{name} advanced from {from} to {to} after working through a bottleneck with an instructor.',
    ),
    tr('A period of uninterrupted cultivation brought {name} from {from} to {to}.'),
    tr('{name} advanced from {from} to {to} after repeated practice corrected an uneven qi flow.'),
    tr(
      'Notes taken during lessons helped {name} correct a persistent error and advance from {from} to {to}.',
    ),
    tr(
      '{name} reached {to} from {from} after cultivating in a quieter room away from the busy practice courts.',
    ),
    tr('A careful review of their cultivation method brought {name} from {from} to {to}.'),
    tr(
      '{name} advanced from {from} to {to} after consolidating the progress made between field assignments.',
    ),
    tr('Comparing practice notes with fellow disciples helped {name} advance from {from} to {to}.'),
    tr(
      '{name} reached {to} from {from} after gathering the materials needed to resume stalled cultivation.',
    ),
    tr(
      '{name} advanced from {from} to {to} after adjusting their cultivation sessions to the qi around them.',
    ),
    tr(
      'An instructor identified a lapse in control. Correcting it helped {name} advance from {from} to {to}.',
    ),
    tr(
      '{name} reached {to} from {from} after a regular cultivation schedule replaced scattered practice.',
    ),
    tr('{name} advanced from {from} to {to} after refining their control over accumulated qi.'),
    tr(
      'Lessons learned from a sparring defeat sent {name} back to cultivation practice, leading from {from} to {to}.',
    ),
    tr(
      '{name} reached {to} from {from} after patient practice resolved an obstruction in their cultivation.',
    ),
    tr(
      '{name} advanced from {from} to {to} after setting aside new techniques to strengthen their foundation.',
    ),
  ],
  altarCompressed: [
    tr(
      '{name} completed compression {count} after reaching a Compression Altar they had yet to use and enduring its pressure.',
    ),
    tr(
      'A search for a distinct Compression Altar ended in success. {name} completed compression {count}.',
    ),
    tr('{name} returned from a distinct Compression Altar with compression {count} complete.'),
    tr('After securing access to a Compression Altar, {name} completed compression {count}.'),
    tr("{name} endured a distinct altar's pressure and recorded compression {count}."),
    tr('Preparation at a new Compression Altar allowed {name} to complete compression {count}.'),
    tr(
      '{name} completed compression {count}, bringing a distinct altar into their cultivation record.',
    ),
    tr(
      'The journey to a distinct Compression Altar bore results. {name} completed compression {count}.',
    ),
    tr(
      '{name} sustained the pressure at a distinct altar long enough to complete compression {count}.',
    ),
    tr('Having located an altar they had yet to use, {name} completed compression {count}.'),
    tr(
      "{name} completed compression {count} after preparing for a distinct altar's particular qi conditions.",
    ),
    tr("A Compression Altar tested {name}'s core. Compression {count} is now complete."),
    tr(
      '{name} returned with a denser core after completing compression {count} at a distinct altar.',
    ),
    tr("Careful control through a distinct altar's pressure earned {name} compression {count}."),
    tr(
      '{name} completed compression {count} after holding their core steady at a distinct Compression Altar.',
    ),
    tr('Access to a distinct altar allowed {name} to complete compression {count}.'),
    tr(
      '{name} brought preparations to a successful close with compression {count} at a distinct altar.',
    ),
    tr(
      'A distinct altar has been recorded for {name}, who completed compression {count} under its pressure.',
    ),
    tr(
      '{name} completed compression {count} after adapting to the qi of a distinct Compression Altar.',
    ),
    tr("The search for a distinct altar advanced {name}'s cultivation with compression {count}."),
  ],
  breakthroughFailed: [
    tr('{name} survived a failed {attempt} after losing control of the gathered qi.'),
    tr(
      "A lapse in breathing broke {name}'s concentration during the {attempt}. The attempt failed, but they survived.",
    ),
    tr("{name}'s {attempt} failed when the gathered qi dispersed before the change could hold."),
    tr(
      '{name} survived a failed {attempt} after an uneven circulation of qi disrupted the preparations.',
    ),
    tr(
      '{name} survived a failed {attempt} after pushing the gathered qi faster than they could control.',
    ),
    tr(
      "The strain of maintaining the {attempt} exhausted {name}'s control. They survived the failure.",
    ),
    tr("A fluctuation in the surrounding qi disrupted {name}'s {attempt}, which they survived."),
    tr(
      "{name}'s preparation left a weakness that emerged during the {attempt}. The disciple survived the failure.",
    ),
    tr(
      "A mistimed adjustment scattered the qi gathered for {name}'s {attempt}. The disciple survived.",
    ),
    tr('{name} survived the collapse of a {attempt} after its pressure exceeded their control.'),
    tr(
      "{name}'s qi circulation faltered under strain during the {attempt}. They survived the failed attempt.",
    ),
    tr('{name} survived a failed {attempt} after a sudden surge broke their concentration.'),
    tr(
      "The change achieved during {name}'s {attempt} proved unstable. They survived its collapse.",
    ),
    tr('{name} failed to sustain the qi needed for a {attempt} and survived the attempt.'),
    tr('{name} survived a failed {attempt} after committing too much qi to its opening stage.'),
    tr(
      "{name}'s {attempt} failed when pressure rose faster than their preparations allowed. They survived.",
    ),
    tr('{name} survived a failed {attempt} after overlooking an error in the circulation method.'),
    tr(
      "Accumulated strain disrupted {name}'s control during the {attempt}. They survived the failure.",
    ),
    tr(
      '{name} survived a failed {attempt} after struggling to keep the gathered qi evenly distributed.',
    ),
    tr(
      "{name}'s {attempt} ended in failure when their control gave way near completion. They survived.",
    ),
  ],
  died: [
    tr('{name} died {cause}.'),
    tr("The sect recorded {name}'s death {cause}."),
    tr('{name} lost their life {cause}. Their name has been removed from the active roll.'),
    tr('A death report confirms that {name} died {cause}.'),
    tr("{name}'s service ended {cause}. The registry records their death."),
    tr('The registry lists {name} among the dead, lost {cause}.'),
    tr("{name} perished {cause}, leaving a vacancy in the sect's ranks."),
    tr('The sect received confirmation that {name} died {cause}.'),
    tr('{name} died {cause}. The duty roster has been amended.'),
    tr('The latest casualty record names {name}, who died {cause}.'),
    tr('{name} died {cause}. The sect has closed their active service record.'),
    tr('The registry confirms that {name} died {cause}.'),
    tr("{name}'s death {cause} has been entered in the register."),
    tr('The active roll has lost {name}, who died {cause}.'),
    tr('{name} died {cause}. Their outstanding assignments return to the Mission Hall.'),
    tr('The sect struck {name} from its active duty list after their death {cause}.'),
    tr('{name} lost their life {cause}. The registry preserves the report beside their name.'),
    tr("Confirmation reached the sect of {name}'s death {cause}."),
    tr('{name} died {cause}, and the sect entered the loss in its casualty record.'),
    tr("The duty lists were corrected following {name}'s death {cause}."),
  ],
  lost: {
    yinyingMine: [
      tr('{name} failed to return from a Yinying Mine work party. The sect presumed them dead.'),
      tr('A collapse sealed {name} below the marked routes in Yinying Mine. The sect entered them among the dead.'),
      tr('The last report placed {name} beyond the Yinying Mine flare line. Searchers could not reach them, and the sect presumed them dead.'),
      tr('{name} vanished when a mine crew was separated underground. The sect closed the search and recorded their presumed death.'),
      tr('A shift ended with one empty place in the Yinying Mine lift. The sect presumed {name} had died below.'),
      tr('The mine crew found {name}’s tools beside a flooded passage but no path through it. The sect recorded a presumed death.'),
      tr('A broken flare signal was the last word from {name} in the deep tunnels. The sect added them to the death roll.'),
      tr('The route markers ended at a fresh cave-in during {name}’s shift. After the search failed, the sect presumed them dead.'),
      tr('No one from the crew saw {name} after the shadowed passage went dark. The sect recorded their presumed death.'),
      tr('A mine search recovered {name}’s pack from a sealed chamber, but the chamber could not be opened. The sect listed them as dead.'),
      tr('The lift returned from {name}’s shift short of its full crew. The last signal came from below the safe workings, so the sect presumed them dead.'),
      tr('Miners lost {name} beyond the old formation-marked tunnels. The sect ended the search and entered a presumed death.'),
    ],
    duty: [
      tr('{name} never returned from a patrol sent to clear beasts from the mountain road. The sect presumed them dead.'),
      tr('A flash flood scattered the supply party carrying {name}. Searchers found the torn packs downstream and the sect recorded a presumed death.'),
      tr('The escort reached its destination without {name} after a beast attack on the pass. The sect entered them among the dead.'),
      tr('A storm erased the trail of {name}’s herb-gathering party. The sect closed the search and presumed them dead.'),
      tr('The watch found an abandoned camp and a broken signal bell after {name}’s patrol failed to return. The sect listed them as presumed dead.'),
      tr('A landslide buried the road used by {name}’s field team. No one found a way through the debris, and the sect recorded their presumed death.'),
      tr('The caravan reached the sect with one fewer guard after crossing the northern pass. {name} was presumed dead.'),
      tr('A beast chase pulled {name} away from the marked trail. The search found tracks leading into rough ground, and the sect entered a presumed death.'),
      tr('The field team returned with {name}’s damaged gear but no sign of them. The sect struck their name from the active roll as presumed dead.'),
      tr('The river took the bridge and the retreat route with it during {name}’s assignment. The sect received no further report and presumed them dead.'),
      tr('Smoke covered the outpost during an attack, and the surviving workers could not find {name}. The sect recorded their presumed death.'),
      tr('A search party found the supply trail cut off beyond the last watch post. {name} was missing, and the sect entered them among the dead.'),
    ],
    breakthrough: [
      tr('{name} did not emerge from a remote chamber after their breakthrough failed. Searchers found no body, and the sect presumed them dead.'),
      tr('The report from {name}’s breakthrough site ended when the shelter entrance collapsed. The sect recorded their presumed death.'),
      tr('A failed breakthrough left {name} missing from the mountain refuge where they had been training. The sect closed the search and entered a death.'),
      tr('Searchers found the outer room of {name}’s breakthrough shelter split by falling stone, but no trace of them. The sect presumed them dead.'),
      tr('The warning formation at {name}’s secluded training site went silent during a breakthrough attempt. The sect listed them as presumed dead.'),
      tr('A qi discharge damaged the path to {name}’s breakthrough chamber. The chamber could not be reached, and the sect entered a presumed death.'),
      tr('{name}’s companions escaped the remote site after the failed attempt but could not find them in the dust-filled chambers. The sect recorded their presumed death.'),
      tr('The stone door at {name}’s training refuge jammed after the breakthrough failure. With no answer from inside, the sect presumed them dead.'),
      tr('A search of the broken refuge found the tools {name} had taken for their breakthrough, but no survivor. The sect added their name to the death roll.'),
      tr('The path to {name}’s breakthrough site vanished beneath a rockfall. The sect could not reach the chamber and presumed them dead.'),
      tr('Smoke and loose stone drove the search party from {name}’s breakthrough shelter. The sect ended the search and recorded their presumed death.'),
      tr('No one saw {name} leave the remote chamber after their breakthrough failed. The sect amended the roster to show a presumed death.'),
    ],
    compression: [
      tr('{name} vanished when the approach to a Compression Altar collapsed during a dangerous attempt. The sect presumed them dead.'),
      tr('The search for {name} stopped at a sealed passage near the Compression Altar. The sect entered a presumed death in the record.'),
      tr('A failed core compression left {name} missing beyond the altar chamber. The sect found no way through and listed them as dead.'),
      tr('Falling stone blocked the return path from {name}’s Compression Altar. Searchers found no trace of them, and the sect presumed them dead.'),
      tr('The formation markers outside the altar chamber were crushed during {name}’s attempt. The sect could not find them and recorded a presumed death.'),
      tr('No signal came from the far side of the collapsed altar passage where {name} had been compressing their core. The sect listed them as dead.'),
      tr('The escort returned from the Compression Altar without {name} after a cave-in cut off the lower route. The sect presumed them dead.'),
      tr('A cracked altar chamber forced the search party back before they could find {name}. The sect entered them among the presumed dead.'),
      tr('The route to {name}’s Compression Altar was buried under fallen stone. Their search ended there, and the sect recorded their presumed death.'),
      tr('The last marker on the path to the altar showed that {name} had gone inside. The passage failed before anyone saw them return, so the sect listed them as dead.'),
      tr('A damaged support formation sealed the chamber where {name} attempted core compression. The sect presumed them dead when the search failed.'),
      tr('Searchers found a broken carrying frame outside the altar route but no sign of {name}. The sect entered a presumed death.'),
    ],
  },
  absent: [
    tr('{name} is absent from sect duties. {reason}'),
    tr('The active duty list now excludes {name}. {reason}'),
    tr("{name}'s duties have been suspended. {reason}"),
    tr('The registry marks {name} absent. {reason}'),
    tr('{name} is unavailable for sect assignments. {reason}'),
    tr("The sect has recorded {name}'s absence. {reason}"),
    tr('{name} has been removed from the current duty rotation. {reason}'),
    tr('The duty record for {name} now carries an absence notice. {reason}'),
    tr("{name}'s place on the active roster has been suspended. {reason}"),
    tr("The registry records a change in {name}'s availability. {reason}"),
    tr('{name} is listed as absent pending further word. {reason}'),
    tr('Sect assignments will proceed without {name}. {reason}'),
    tr("{name}'s name has been set aside on the duty list. {reason}"),
    tr('The sect has amended its roster to show {name} absent. {reason}'),
    tr('{name} remains a member but is absent from active service. {reason}'),
    tr("An absence entry has been added to {name}'s service record. {reason}"),
    tr("The active roster has been revised following {name}'s absence. {reason}"),
    tr('{name} is currently beyond the reach of ordinary sect assignments. {reason}'),
    tr("The duty lists now account for {name}'s absence. {reason}"),
    tr("{name}'s service record has been marked absent. {reason}"),
  ],
  departed: [
    tr('{name} left the sect. {reason}'),
    tr("{name}'s membership of the sect has ended. {reason}"),
    tr('{name} was removed from the sect register. {reason}'),
    tr("The registry records {name}'s departure. {reason}"),
    tr("{name}'s service to the sect has ended. {reason}"),
    tr("The sect has closed {name}'s membership record. {reason}"),
    tr('{name} is listed as a former member. {reason}'),
    tr("The roster has been amended following {name}'s departure. {reason}"),
    tr("{name} has left the Nine Mountain Sect's ranks. {reason}"),
    tr('A departure notice has been entered for {name}. {reason}'),
    tr("{name}'s name has been removed from the membership roll. {reason}"),
    tr("The register now records {name}'s service as ended. {reason}"),
    tr('{name} is no longer available for sect duties as a member. {reason}'),
    tr('The sect struck {name} from its membership lists. {reason}'),
    tr("{name}'s departure has been confirmed in the register. {reason}"),
    tr('The membership roll has lost {name}. {reason}'),
    tr('{name} ceased serving as a member of the sect. {reason}'),
    tr("The registry closes {name}'s period of sect service. {reason}"),
    tr("{name}'s membership has ended, and the duty lists have been corrected. {reason}"),
    tr("The sect recorded the end of {name}'s membership. {reason}"),
  ],
  returned: [
    tr('{name} returned to active service, allowing the sect to assign duties again.'),
    tr('The sect restored {name} to the duty roster after confirming their return.'),
    tr("{name}'s absence ended, and their name returned to the active roll."),
    tr("Confirmation of {name}'s return allowed the registry to restore their active status."),
    tr('{name} is available for assignments again following their return.'),
    tr('The registry reinstated {name} on the active roll after their absence ended.'),
    tr('{name} resumed active service, and the duty lists were updated accordingly.'),
    tr('With {name} back in active service, the sect revised its assignment roster.'),
    tr("{name}'s return was confirmed and their absence notice withdrawn."),
    tr('The sect entered {name} on the duty list again after their return.'),
    tr('{name} returned from absence to resume sect responsibilities.'),
    tr("The registry closed {name}'s absence record following their return to service."),
    tr('{name} became available for sect work again when their absence ended.'),
    tr('The active roll once more includes {name}, whose return has been confirmed.'),
    tr('{name} returned to sect duties, restoring a member to the available roster.'),
    tr("The sect lifted {name}'s absence designation after confirming their availability."),
    tr("{name}'s return brought their service record back to active status."),
    tr('The duty roster was amended to include {name} following their return.'),
    tr(
      '{name} resumed service after an absence. The registry confirms they can receive assignments.',
    ),
    tr("The sect restored {name}'s active standing on confirmation of their return."),
  ],
  presumedDeathReturn: {
    yinyingMine: [
      tr('{name} escaped Yinying Mine after being trapped below the working levels. The sect struck their presumed death from the records and restored them to the active roll.'),
      tr('A crew breaking into a sealed Yinying Mine passage found {name} alive. The sect withdrew the death entry and returned them to the roster.'),
      tr('{name} followed an old drainage channel out of the deep workings. The sect cancelled their presumed death and restored their place on the roll.'),
      tr('Miners heard {name} striking a tool against stone beyond a collapsed route. The sect removed the death notice and reinstated them.'),
      tr('{name} reached the surface through an abandoned ore shaft. The sect corrected the death record and welcomed them back to active service.'),
      tr('A flare from below the marked tunnels led a search crew to {name}. The sect rescinded the presumed death and restored their name to the active roll.'),
      tr('{name} emerged from a lower tunnel after finding a way around the cave-in. The sect struck the presumed death from its records.'),
      tr('A repair crew opened a blocked air shaft and found {name} alive in the workings. The sect withdrew the death entry and reinstated them.'),
      tr('{name} returned with a mine crew that had found a second route through the old tunnels. The sect erased the presumed death and restored their standing.'),
      tr('The Yinying Mine search resumed when a new passage opened, and the crew found {name} alive beyond it. The sect corrected the register and restored them.'),
      tr('{name} crawled out through a maintenance shaft after surviving below the mine. The sect cancelled the death report and put them back on the roster.'),
      tr('A miner recognized {name}’s signal from behind a sealed wall. The rescue crew brought them out, and the sect struck their presumed death from the record.'),
    ],
    duty: [
      tr('A caravan brought {name} back after finding them alive in a roadside shelter. The sect withdrew the death notice and restored them to the roster.'),
      tr('{name} reached a watch post after the floodwaters fell. The sect cancelled their presumed death and returned them to active service.'),
      tr('A village healer sent word that {name} had survived the beast attack and was fit to travel. The sect corrected the death record and reinstated them.'),
      tr('The road crew found {name} beyond the landslide, alive and cut off from the sect. Their presumed death was struck from the records.'),
      tr('{name} returned with traders who had found them on the far side of the northern pass. The sect withdrew the death entry and restored their place.'),
      tr('A patrol found {name} sheltering in an abandoned storehouse until the beasts left the route. The sect rescinded the death report and reinstated them.'),
      tr('{name} came back along the river after reaching a crossing downstream. The sect amended the registry and removed their presumed death.'),
      tr('Workers repairing the outpost found {name} alive beneath its collapsed store room. The sect struck the death notice and returned them to the active roll.'),
      tr('A returning herb party met {name} on the old mountain trail. The sect withdrew the presumed death and restored their name to the duty roster.'),
      tr('{name} reached the sect after spending months among a caravan cut off by the storm. The registry cancelled their death entry and reinstated them.'),
      tr('The search team found {name} alive in a ravine below the route where their patrol disappeared. The sect rescinded the presumed death and restored them.'),
      tr('{name} walked into the Mission Hall after a remote settlement helped them recover. The sect struck their presumed death from the record and reopened their service.'),
    ],
    breakthrough: [
      tr('A search crew cleared the entrance to {name}’s refuge and found them alive inside. The sect withdrew the death entry and restored them to the roster.'),
      tr('{name} escaped the collapsed training chamber after finding a narrow gap behind its inner wall. The sect rescinded their presumed death.'),
      tr('A repair team heard {name} calling from the remote shelter. The sect cancelled the death report and reinstated them on the active roll.'),
      tr('{name} reached the nearest watch post after crawling out through a damaged service passage. The sect struck their presumed death from the records.'),
      tr('The searchers reopened a blocked path and found {name} alive beyond the breakthrough chamber. The sect withdrew their death notice and restored them.'),
      tr('{name} had survived in a sealed side room until the dust cleared enough to find an exit. The sect corrected the register and returned them to service.'),
      tr('A passing cultivator found {name} sheltering near the ruined training site and escorted them back. The sect rescinded the presumed death.'),
      tr('{name} returned from the remote refuge after a local family helped them reach the road. The sect removed the death entry and reinstated them.'),
      tr('The search party found {name} alive beneath the fallen outer chamber. The sect struck their presumed death from the records and restored their standing.'),
      tr('{name} emerged from the refuge after breaking through a blocked passage. The sect withdrew the death report and put them back on the roster.'),
      tr('A signal from the training site led the sect to {name}, alive in a chamber beyond the collapse. Their presumed death was cancelled.'),
      tr('{name} made it back to the mountain road after escaping the damaged breakthrough shelter. The sect corrected the register and restored them to active duty.'),
    ],
    compression: [
      tr('A second search route reached the altar chamber and found {name} alive. The sect struck their presumed death from the record and restored them to the roster.'),
      tr('{name} escaped the sealed Compression Altar passage through a maintenance tunnel. The sect withdrew the death entry and reinstated them.'),
      tr('A faint signal from beyond the altar collapse led rescuers to {name}. The sect cancelled their presumed death and returned them to active service.'),
      tr('{name} found a narrow exit from the blocked altar route and reached the escort post. The sect corrected the death record and restored their standing.'),
      tr('The search crew opened a way into the chamber and brought {name} out alive. The sect rescinded the death notice and restored them to the active roll.'),
      tr('{name} survived in a side chamber near the Compression Altar until the search party cleared the passage. The sect withdrew their presumed death.'),
      tr('A formation repair crew opened the blocked altar route and found {name}. The sect struck their death entry and reinstated them on the roster.'),
      tr('{name} returned by following the escort marks out from the far side of the collapse. The sect cancelled their presumed death and restored them to service.'),
      tr('A miner heard {name} beyond the sealed altar passage and led rescuers to them. The sect amended the register and removed their death notice.'),
      tr('{name} reached the surface after finding an old access path around the fallen stone. The sect withdrew the presumed death and returned them to the active roll.'),
      tr('The sect reopened the search after a marker shifted, then found {name} alive near the altar chamber. Their presumed death was struck from the record.'),
      tr('{name} walked out from the Compression Altar route after clearing enough stone to pass. The sect rescinded the death report and reinstated them.'),
    ],
  },
  misc: [
    tr(
      'The Mission Hall posted additional road patrols after merchants reported fresh beast tracks beside a supply route.',
    ),
    tr(
      'Herb garden workers cleared silt from the irrigation channels after water began pooling around the roots.',
    ),
    tr(
      'The Crafting Hall replaced cracked furnace linings after a routine inspection found qi leaking through the stone.',
    ),
    tr(
      'Mine crews renewed the tunnel markers where ore dust had hidden the route back to the surface.',
    ),
    tr(
      'The Recipe Library replaced a worn copying brush after disciples returned several pages with blotted measurements.',
    ),
    tr(
      'The sect healer requested fresh supplies of medicinal herbs after treating a run of gathering injuries.',
    ),
    tr(
      'The Favour Exchange replenished its shelves after a busy round of mission payments left several bins empty.',
    ),
    tr(
      'Instructors held a joint practice session so disciples from different schools could test their defences against unfamiliar techniques.',
    ),
    tr(
      'The Falling Star Observatory sent copies of its latest observations for the sect archives, preserving another month of sky records.',
    ),
    tr(
      'A work detail repaired loose steps on a mountain path after porters reported slipping with their loads.',
    ),
    tr(
      'Mine supplies included a fresh batch of Yinying Flares to replace those spent keeping shadows away from working tunnels.',
    ),
    tr(
      'The Mission Hall renewed its requests for spirit ore after the Crafting Hall reported low stocks.',
    ),
    tr(
      'Herb gatherers delivered their bundles early so the garden workers could sort damaged leaves before rot spread through the baskets.',
    ),
    tr(
      'A lesson on qi control moved to a larger room after more Outer Disciples arrived than the benches could hold.',
    ),
    tr(
      'The sect sent a repair crew to clear grit from formation channels after an inspection found an uneven flow of qi.',
    ),
    tr(
      'The archives received corrected copies of mission reports after clerks found conflicting route descriptions.',
    ),
    tr(
      'The Crafting Hall set aside a bench for tool repairs after miners returned with chipped picks and loose handles.',
    ),
    tr(
      'Instructors revised the practice schedule after several groups requested the same training space.',
    ),
    tr(
      'The Mission Hall copied recent beast sightings onto its route notices so departing disciples could choose safer paths.',
    ),
    tr(
      'The sect dried and rebound a bundle of recipe copies after damp spread through a storage cupboard.',
    ),
  ],
} satisfies Record<
  string,
  | readonly TranslatableString[]
  | Readonly<Record<string, readonly TranslatableString[]>>
>;

export const sectHistoryDeathCauses = {
  mysterious: [
    tr('under mysterious circumstances near Fifth Mountain'),
    tr('in a secluded courtyard, surrounded by withered petals'),
    tr(
      'under mysterious circumstances, with their body found drained of blood beside a mountain path',
    ),
    tr('beside a bloodstained formation in a disused chamber'),
    tr('after returning from Fifth Mountain with dark marks spreading across their skin'),
    tr('under mysterious circumstances, with roots threaded through their meridians'),
    tr('after collapsing with dark petals breaking through their skin'),
    tr('in an empty chamber, with a faded seal on their neck'),
    tr(
      'under mysterious circumstances, with only torn sect robes and blackened petals left around their remains',
    ),
    tr('under mysterious circumstances beside a sealed courtyard'),
    tr('beneath Fifth Mountain, with their body withered inside their robes'),
    tr('in a chamber stained with blood and crushed blossoms'),
  ],
  compression: [
    tr('when Compression Altar pressure overwhelmed their core'),
    tr('after losing control of qi during a core compression'),
    tr("when their core destabilised under an altar's pressure"),
    tr('from the backlash of a failed Compression Altar attempt'),
    tr('when an attempted compression drove qi beyond their control'),
    tr('after an altar compression ruptured their cultivation foundation'),
    tr('when mounting altar pressure broke their control of the core'),
    tr('during a core compression that became violently unstable'),
    tr('after failing to contain the qi compressed at an altar'),
    tr('when their core gave way during an altar attempt'),
    tr('from injuries caused by a failed core compression'),
    tr('when a Compression Altar attempt ended in an uncontrolled release of qi'),
    tr('after the pressure of a core compression exceeded what they could withstand'),
    tr('when their cultivation destabilised during an altar compression'),
    tr('during a Compression Altar attempt that overwhelmed their preparations'),
    tr('after their control faltered at the height of an altar compression'),
    tr('when their core failed to withstand the strain of compression'),
    tr('from a fatal surge of qi during a Compression Altar attempt'),
    tr('after an unstable core compression released its gathered pressure'),
    tr('when a failed altar compression broke their control of the gathered qi'),
  ],
  duty: [
    tr('during a beast attack on a gathering party'),
    tr('while defending a supply caravan from beasts'),
    tr('after a patrol was overrun by spirit beasts'),
    tr('from wounds sustained on a sect hunting assignment'),
    tr('when a gathering route collapsed beneath their feet'),
    tr('during an attempt to recover supplies from a beast den'),
    tr('while clearing beasts from a road used by sect porters'),
    tr('after being cut off from a patrol during a beast attack'),
    tr('from injuries suffered while escorting herb gatherers'),
    tr("when a hunting target broke through the party's defences"),
    tr('while guarding a camp on a sect expedition'),
    tr("after an assignment took them into a beast's nesting ground"),
    tr('during a failed retreat from a dangerous gathering site'),
    tr('from wounds received protecting a wounded fellow disciple'),
    tr('when a beast struck the rear of a travelling work party'),
    tr('while checking a reported threat to a supply route'),
    tr('after falling on a hazardous mountain assignment'),
    tr('during a beast cull ordered by the Mission Hall'),
    tr('when a gathering party encountered more beasts than it could hold off'),
    tr('from injuries sustained returning from a sect assignment'),
  ],
  yinyingMine: [
    tr('when shadows cut off the retreat from a working tunnel in Yinying Mine'),
    tr(
      "after a shadow beast broke through the light of the working party's flares in Yinying Mine",
    ),
    tr('when a tunnel collapse trapped them below the working levels of Yinying Mine'),
    tr('from wounds inflicted by shadows while hauling ore through Yinying Mine'),
    tr('after exhausting their flares on a descent into Yinying Mine'),
    tr('when shadows swept through an exposed ore face in Yinying Mine'),
    tr('during a failed retreat from a shadow-filled shaft in Yinying Mine'),
    tr('while helping another miner escape the shadows in Yinying Mine'),
    tr('after straying beyond the marked return route in Yinying Mine'),
    tr('when falling rocks sealed an escape route in Yinying Mine'),
    tr('from shadow injuries suffered while scouting a side tunnel in Yinying Mine'),
    tr('when a mining party was separated in the darkness of Yinying Mine'),
    tr('after a shadow creature ambushed the ore carriers in Yinying Mine'),
    tr('during an attempt to reach a trapped work party in Yinying Mine'),
    tr('when shadows filled a newly opened passage in Yinying Mine'),
    tr('after pushing too far beyond the flare-lit tunnels of Yinying Mine'),
    tr('from wounds sustained guarding a retreating party in Yinying Mine'),
    tr('when a weakened ledge gave way inside Yinying Mine'),
    tr('after shadows surrounded the route to the surface in Yinying Mine'),
    tr('while attempting to drive shadow creatures from a working tunnel in Yinying Mine'),
  ],
  breakthrough: [
    tr('when a breakthrough drove qi beyond their control'),
    tr('after the gathered qi broke loose during a breakthrough'),
    tr('when a breakthrough attempt collapsed before the new stage could stabilise'),
    tr('under the pressure of a failed cultivation breakthrough'),
    tr('after losing control during the final transition of a breakthrough'),
    tr('when unstable qi overwhelmed them during a breakthrough'),
    tr('from injuries caused by a failed breakthrough attempt'),
    tr('when a cultivation breakthrough became violently unstable'),
    tr('after the pressure of a breakthrough exceeded what they could withstand'),
    tr('during a breakthrough that failed to hold its new stage'),
    tr('when their control of qi failed at the breakthrough threshold'),
    tr('after a breakthrough attempt released its gathered qi uncontrollably'),
    tr('when a cultivation transition broke down under mounting pressure'),
    tr('from the backlash of an unsuccessful breakthrough'),
    tr('when their cultivation destabilised during a breakthrough attempt'),
    tr('after failing to contain the qi gathered for a breakthrough'),
    tr('during an unstable breakthrough that overwhelmed their preparations'),
    tr('when the final stage of a breakthrough collapsed'),
    tr('after a breakthrough went beyond their ability to control its pressure'),
    tr('when a failed transition released a fatal surge of qi'),
  ],
} satisfies Record<string, readonly TranslatableString[]>;
