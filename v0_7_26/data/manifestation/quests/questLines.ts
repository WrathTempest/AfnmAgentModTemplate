import { tr } from '../../../util/translation';
import type { Translatable } from '../../../types/translatable';
import type { ManifestationQuestKind } from '../../../types/breakthrough';

/**
 * Narrative line pools for the manifestation quest phases. Voice matches the
 * existing manifestation actions (see fight.ts / craft.ts): terse third-person
 * past tense with the lifeform as the implicit subject. Each line is a small
 * self-contained vignette with concrete, sensory detail, and every one names the
 * commission / order / contract / posting / bounty it serves so the diary reads
 * as a purposeful quest arc rather than a string of unrelated chores. Each pool
 * only references variables guaranteed for that phase.
 */

type Vars = Record<string, Translatable | number>;
const CTX = 'manifestation-log';

export const travelToGiverLines = (vars: Vars): Translatable[] => [
  tr('Heard a board at {location} was thick with postings and set off before the dew had evaporated from the grass.', vars, CTX),
  tr('Spent the last of their coin on a hot meal, then turned down the road to {location} to find work that paid.', vars, CTX),
  tr('Followed a merchant train most of the way to {location}, set on signing a contract before the week was out.', vars, CTX),
  tr('Caught word from a passing courier that {location} had commissions going unclaimed and changed course that same hour.', vars, CTX),
  tr('Walked into {location} footsore and hungry, already reading the wall of postings before the gate guard finished waving them through.', vars, CTX),
  tr('Left a quiet valley behind and made for the commission hall at {location}, tired of days that ended with nothing earned.', vars, CTX),
  tr('Took the high pass to {location} to claim a posting two days sooner, and arrived with frost still in their hair.', vars, CTX),
  tr('Decided the wandering had gone on long enough and pointed their boots at the contracts waiting in {location}.', vars, CTX),
  tr('Heard two travellers arguing over a posting at {location} and went to see whether the work was worth the shouting.', vars, CTX),
  tr('Reached {location} as the market closed and lingered by the board, weighing one commission against another by lantern light.', vars, CTX),
];

export const travelToObjectiveLines = (
  kind: ManifestationQuestKind,
  vars: Vars,
): Translatable[] =>
  kind === 'crafting'
    ? [
        tr('Set out for {location} with the commission folded in a sleeve, repeating the {ingredient} it called for the whole way.', vars, CTX),
        tr('Took the river road toward {location}, watching the banks for any {ingredient} the order needed growing wild.', vars, CTX),
        tr('Walked half a day to {location} behind a salt cart, the commission\'s list of {ingredient} held against their chest.', vars, CTX),
        tr('Made for {location} to fill the order, settling on which stall sold the cleanest {ingredient} before they even arrived.', vars, CTX),
        tr('Climbed the switchbacks to {location} with an empty pack and a contract that demanded good {ingredient}.', vars, CTX),
        tr('Crossed two valleys to reach {location}, the commission\'s hunger for {ingredient} pushing them past their usual camp.', vars, CTX),
        tr('Followed cart ruts toward {location}, working out where the freshest {ingredient} for the job might be had this late.', vars, CTX),
        tr('Pushed on to {location} through a thin drizzle, keeping the contract dry under an oilcloth and its {ingredient} in mind.', vars, CTX),
        tr('Took the long flat road to {location} and spent the walking planning every fold the commissioned {ingredient} would need.', vars, CTX),
        tr('Set off for {location} before dawn, hoping to reach the {ingredient} sellers the order depended on while stock was cold.', vars, CTX),
      ]
    : [
        tr('Broke camp in the dark and headed for {location}, where the posting said farmers were losing stock to a {beast}.', vars, CTX),
        tr('Followed the contract\'s directions toward {location}, the {beast} hunt fixed in mind and a whetstone working at each rest.', vars, CTX),
        tr('Cut overland to {location} on the bounty\'s word, reading the mud for any sign the {beast} had passed.', vars, CTX),
        tr('Pushed toward {location} at a hunting pace, the posting promising coin for the {beast} brought down.', vars, CTX),
        tr('Took the ridge trail above {location} to come at the contracted {beast} from high ground.', vars, CTX),
        tr('Tracked the bounty\'s {beast} all the way to the edge of {location} and made a cold camp to listen for it.', vars, CTX),
        tr('Walked into {location} asking after the {beast} the board had named until someone pointed them at the treeline.', vars, CTX),
        tr('Followed a trail of broken fences to {location}, certain the {beast} the contract described would not be far.', vars, CTX),
        tr('Crossed a flooded ford to reach {location} a day early, wanting to learn the ground before filling the {beast} posting.', vars, CTX),
        tr('Made for {location} with a borrowed spear and the contract\'s description of the {beast} scrawled on a scrap of bark.', vars, CTX),
      ];

export const gatherLines = (
  source: 'market' | 'hunt',
  success: boolean,
  vars: Vars,
): Translatable[] => {
  if (source === 'market') {
    return success
      ? [
          tr('Haggled a fair price for the {ingredient} the commission needed at {location} and wrapped each piece against the road.', vars, CTX),
          tr('Walked the {location} stalls twice for the order\'s {ingredient}, sniffed every bundle, and found a batch with no hidden rot.', vars, CTX),
          tr('Traded a morning of small talk and a mended strap for first pick of the {ingredient} the contract required at {location}.', vars, CTX),
          tr('Found a seller at {location} with the {ingredient} still cellar-cold and bought enough for the whole commission before dawn.', vars, CTX),
          tr('Counted out coin for the order\'s {ingredient} at {location}, bit each piece from habit, and shook on a batch fit for the work.', vars, CTX),
          tr('Spotted a flaw in the first {ingredient} offered at {location}, named the commission it was for, and got better stock for less.', vars, CTX),
          tr('Caught a stallholder at {location} packing up early and bought their last {ingredient}, just enough to finish the posting.', vars, CTX),
          tr('Beat a rival buyer to the {ingredient} the contract demanded at {location} by arriving while the lamps were still lit.', vars, CTX),
          tr('Picked through three carts at {location} before settling on {ingredient} cured exactly the way the commissioned recipe wanted.', vars, CTX),
          tr('Bought the order\'s {ingredient} at {location} from an old grower who threw in extra once they heard what it was for.', vars, CTX),
        ]
      : [
          tr('Picked through every {ingredient} stall at {location} and found nothing clean enough to start the commission.', vars, CTX),
          tr('Reached {location} a day after the good {ingredient} sold out and walked away unable to begin the order.', vars, CTX),
          tr('Argued the {ingredient} price down at {location} for the job until the seller folded their arms and turned away.', vars, CTX),
          tr('Bought the order\'s {ingredient} at {location} that looked fine in the lamplight and turned soft before camp was made.', vars, CTX),
          tr('Got cheated on a measure of {ingredient} at {location} and only on the trail realised the commission would come up short.', vars, CTX),
          tr('Found the {ingredient} sellers the contract needed all shuttered for a festival at {location} and lost two days.', vars, CTX),
          tr('Spent half the commission\'s budget on {ingredient} at {location} before realising the batch was last season\'s and dry.', vars, CTX),
          tr('Watched the last {ingredient} the order required at {location} go to a guild buyer with deeper pockets.', vars, CTX),
        ];
  }
  return success
    ? [
        tr('Worked the brush at {location} until they had the {ingredient} the commission called for, with a few spares besides.', vars, CTX),
        tr('Tracked the right beasts through {location} for the order\'s {ingredient} and took only what it needed, leaving the rest.', vars, CTX),
        tr('Spent a long day at {location} cutting and curing the {ingredient} the contract demanded on a flat rock by the water.', vars, CTX),
        tr('Came back from {location} with a full pack of {ingredient} for the commission and mud past the knee.', vars, CTX),
        tr('Found a whole stand of what the order needed at {location} and filled the bag by noon, the job half done already.', vars, CTX),
        tr('Climbed a thorn slope at {location} for the {ingredient} the recipe wanted and counted the scratches a fair price for the work.', vars, CTX),
        tr('Set snares at {location} the night before and woke to exactly the {ingredient} the commission called for.', vars, CTX),
        tr('Read the weather right at {location} and gathered the contract\'s {ingredient} dry, an hour before the rain came in.', vars, CTX),
      ]
    : [
        tr('Hunted {location} from dawn to dusk and came up short of the {ingredient} the commission needed.', vars, CTX),
        tr('Lost a whole evening at {location} to an {ingredient} trail that went cold, the order no closer.', vars, CTX),
        tr('Ruined half the commission\'s {ingredient} from {location} with a clumsy cut and kept the rest in shame.', vars, CTX),
        tr('Got turned around in fog at {location} and came back with the wrong {ingredient} for the job entirely.', vars, CTX),
        tr('Found the {ingredient} the contract needed at {location} already stripped by someone who had worked the ground first.', vars, CTX),
        tr('Slipped crossing a creek at {location} and watched a morning of the commission\'s {ingredient} float away downstream.', vars, CTX),
      ];
};

export const craftLines = (success: boolean, vars: Vars): Translatable[] =>
  success
    ? [
        tr('Set up at a borrowed bench and folded the {ingredient} into the {product} the commission had ordered, working by feel.', vars, CTX),
        tr('Worked past dark in a rented corner and lifted the commissioned {product} out of the heat, the {ingredient} fully turned.', vars, CTX),
        tr('Matched their breath to the simmer of the {ingredient} and the {product} the contract called for came together cleanly.', vars, CTX),
        tr('Burnt the first {product}, swore once, and got the commission\'s piece right on the second attempt.', vars, CTX),
        tr('Brought the ordered {product} to the right colour on the first try and set it to cool while rain drummed on the roof.', vars, CTX),
        tr('Borrowed a sharper knife, worked the {ingredient} fast, and the {product} the posting wanted came off the bench clean.', vars, CTX),
        tr('Counted the folds out loud through the commissioned {product} and got a result worth handing the requester proudly.', vars, CTX),
        tr('Caught the {ingredient} turning a hair early, adjusted on instinct, and pulled a brighter {product} than the order asked for.', vars, CTX),
        tr('Stayed up through the lantern oil and met the dawn with the commissioned {product} cooling in their hands.', vars, CTX),
        tr('Repaired a cracked mould before starting, then turned out a {product} clean enough that filling the contract felt easy.', vars, CTX),
      ]
    : [
        tr('Mistimed the heat and the commissioned {product} cracked clean in two, taking the {ingredient} with it.', vars, CTX),
        tr('Lost the order\'s {ingredient} to a sudden flare and had nothing but a scorched bench to show the requester.', vars, CTX),
        tr('Pulled the {product} too early, found the {ingredient} half-bound, and tipped the commission\'s first try into the slop.', vars, CTX),
        tr('Sneezed at the worst moment and sent the {ingredient} skating off the bench before the ordered {product} had a shape.', vars, CTX),
        tr('Trusted a substitution halfway through and watched the {ingredient} curdle the commissioned {product} into useless paste.', vars, CTX),
        tr('Let their attention slip for one breath and the {product} cooled wrong, dull and brittle, the order\'s {ingredient} wasted.', vars, CTX),
      ];

export const huntLines = (success: boolean, vars: Vars): Translatable[] =>
  success
    ? [
        tr('Ran the posted {beast} down at {location} and finished the contract before it reached the village fields.', vars, CTX),
        tr('Met the {beast} the bounty named at the edge of {location} and walked off with the proof and a torn sleeve.', vars, CTX),
        tr("Read the {beast}'s charge a beat early at {location} and slipped the killing strike home, the posting as good as done.", vars, CTX),
        tr('Cornered the contracted {beast} in rough ground at {location} and worked it down from outside its reach.', vars, CTX),
        tr('Took the {beast} the board had named at {location} with one good strike after a stalk that lasted half the morning.', vars, CTX),
        tr('Baited the bounty\'s {beast} into the open at {location} with a thrown stone and finished it in the noon sun.', vars, CTX),
        tr('Caught the posted {beast} mid-leap at {location} and brought it down so cleanly the proof barely scuffed the dirt.', vars, CTX),
        tr('Faced the contracted {beast} in pouring rain at {location} and landed the killing blow as it shook water from its hide.', vars, CTX),
        tr('Drove the {beast} the farmers had reported into a narrow defile at {location} and ended the hunt against a sheer wall.', vars, CTX),
        tr('Tracked the bounty\'s {beast} to its den at {location}, drew it clear of the young, and filled the contract on open ground.', vars, CTX),
      ]
    : [
        tr("Lost the posted {beast}'s trail in the trees at {location} and made a cold camp with the contract unfinished.", vars, CTX),
        tr('Took two hard hits from the {beast} at {location} and pulled back from the bounty to wash the blood off at a stream.', vars, CTX),
        tr('Chased the contracted {beast} across {location} until the light failed and the quarry was gone.', vars, CTX),
        tr('Cornered the {beast} the board had named at {location} and watched it turn the moment around in one ugly motion.', vars, CTX),
        tr('Rolled an ankle on loose scree chasing the bounty\'s {beast} at {location} and limped back with the posting still open.', vars, CTX),
        tr("Broke a spear shaft across the {beast}'s flank at {location} and had to abandon the hunt when a second came on.", vars, CTX),
      ];

export const travelToTurnInLines = (
  kind: ManifestationQuestKind,
  vars: Vars,
): Translatable[] =>
  kind === 'crafting'
    ? [
        tr('Wrapped the finished {product} in oilcloth and straw and started the careful walk back to deliver it at {location}.', vars, CTX),
        tr('Turned for {location} with the commissioned {product} riding in the safest pocket of the pack.', vars, CTX),
        tr('Made good time back toward {location} to close the order, stopping at each rest only to check the {product} had not shifted.', vars, CTX),
        tr('Took the smooth road back to {location} rather than the short one, unwilling to risk the contract\'s {product} on rough ground.', vars, CTX),
        tr('Walked the last stretch to {location} in the dark, the {product} the requester was waiting on held against their chest.', vars, CTX),
        tr('Caught a ride toward {location} on a hay cart and kept the commissioned {product} on their lap the whole jolting way.', vars, CTX),
      ]
    : [
        tr('Bundled proof of the {beast} and set off back to claim the bounty at {location} before the carrion birds gathered.', vars, CTX),
        tr('Turned for {location} to close out the contract, the matter of the {beast} settled behind them.', vars, CTX),
        tr('Walked the road back to report at {location} lighter in step for the {beast} being dealt with.', vars, CTX),
        tr('Cut a faster path back to {location}, eager to mark the {beast} done before some rival claimed the posting\'s credit.', vars, CTX),
        tr('Made for {location} with the {beast}\'s mark slung over one shoulder and the contract all but signed off.', vars, CTX),
        tr('Took the river crossing back toward {location} to collect on the {beast}, washing the blood off at the ford on the way.', vars, CTX),
      ];

export const turnInLines = (
  kind: ManifestationQuestKind,
  critical: boolean,
  vars: Vars,
): Translatable[] => {
  if (kind === 'crafting') {
    return critical
      ? [
          tr('Delivered a {product} so fine the clerk at {location} called over two others to look before marking the commission paid.', vars, CTX),
          tr('Set the {product} on the counter at {location} and watched the requester go quiet, then pay above the contract\'s price.', vars, CTX),
          tr('Handed over a {product} at {location} good enough that the hall asked to keep their name for future commissions.', vars, CTX),
        ]
      : [
          tr('Handed the {product} across the counter at {location} and watched the clerk strike the commission from the ledger.', vars, CTX),
          tr('Delivered the {product} to {location}, signed off the order with clean hands, and pocketed the pay.', vars, CTX),
          tr('Set the {product} down at {location}, collected the contract\'s coin, and let out a breath held for days.', vars, CTX),
          tr('Laid the {product} on the requester\'s table at {location} and stayed to see the commission accepted with a smile.', vars, CTX),
          tr('Closed the order at {location}, the {product} taken in without a single complaint.', vars, CTX),
          tr('Turned the {product} over at {location} and added their name to the hall\'s roll of filled commissions.', vars, CTX),
        ];
  }
  return critical
    ? [
        tr('Brought the {beast} contract back to {location} finished so cleanly the clerk added a note to their record.', vars, CTX),
        tr('Reported the {beast} dealt with at {location} and found a crowd waiting to thank them by the time the bounty was paid.', vars, CTX),
        tr('Closed the {beast} posting at {location} so well the hall waived the fee on their next contract.', vars, CTX),
      ]
    : [
        tr('Reported the {beast} dealt with at {location} and collected the bounty before the ink had dried.', vars, CTX),
        tr('Brought proof of the {beast} back to {location} and watched the clerk strike the posting from the wall.', vars, CTX),
        tr('Laid the matter of the {beast} to rest at {location} and pocketed the contract\'s reward with mud still on their boots.', vars, CTX),
        tr('Closed the {beast} contract at {location} to a round of relieved nods from the farmers who had posted it.', vars, CTX),
        tr('Set the {beast}\'s mark on the counter at {location} and let the clerk count out the bounty in spirit stones.', vars, CTX),
        tr('Reported back at {location} that the {beast} the posting named would trouble no one again, and meant it.', vars, CTX),
      ];
};

export const questAbandonLines = (): Translatable[] => [
  tr('The trail to the commissioned work went cold in the hills, and the contract slipped away unfinished.', undefined, CTX),
  tr('Word came that the posting had been handed to someone closer, and the long walk turned to nothing.', undefined, CTX),
  tr('The way to the job stayed blocked by weather and worse, and the commission lapsed before it could begin.', undefined, CTX),
  tr('A flooded river cut the road in two, and by the time it dropped the contract was long claimed.', undefined, CTX),
  tr('The lead the posting promised ran dry mile after mile, until there was nothing to do but turn back.', undefined, CTX),
  tr('The commission soured before they could reach it, and they let the contract go with a hard walk home.', undefined, CTX),
];
