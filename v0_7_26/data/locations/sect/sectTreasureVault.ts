import { ninefoldPillarPill } from '../../items/pills/consumablePills/ninefoldPillarPill';
import { confluenceShards } from '../../items/pillarShards/pc/channelling/sectVault/confluenceShards';
import { threeSchoolsManual } from '../../items/misc/threeSchoolsManual';
import { mountainWardensRobe } from '../../items/clothing/mountainWardensRobe';
import { mountainWardensTalisman } from '../../items/talisman/mountainWardensSeal';
import { mountainWardensStaff } from '../../items/artefacts/mountainWardensStaff';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { resonantMeditationRoom } from '../../house/resonantMeditationRoom';
import { getNumericReward } from '../../../util/getNumericReward';
import { tr } from '../../../util/translation';
import type { VaultBuilding, VaultOffering } from '../../../types/location';
import { realms, type Realm } from '../../../types/realm';
import { returningFormationCore } from '../../items/artefacts/returningFormation';
import { rustedMonkeyKingsStaff } from '../../items/artefacts/monkeyKingsStaff';
import { convergingJadeCauldron } from '../../items/cauldron/convergingJadeCauldron';
import { ashenBellVestments } from '../../items/clothing/ashenBellVestments';
import { redoubledAssaultArmour } from '../../items/clothing/redoubledAssaultArmour';
import { formationBell } from '../../items/combatConsumables/formationParts/formationBell';
import { formationBlade } from '../../items/combatConsumables/formationParts/formationBlade';
import { returningTideArt } from '../../items/condensationArt/returningTideArt';
import { nineFatesFlameII } from '../../items/flames/nineFatesFlame';
import { bankedFurnaceScroll } from '../../items/misc/bankedFurnaceScroll';
import { dropletHandlingManual } from '../../items/misc/dropletHandlingManual';
import { guardianSpiritBell } from '../../items/misc/guardianSpiritBell';
import { returningCycleScroll } from '../../items/misc/returningCycleScroll';
import { secretAltarMap } from '../../items/misc/secretAltarMap';
import { sixPointedFormationScroll } from '../../items/misc/sixPointedFormationScoll';
import { sixSchoolsCompendium } from '../../items/misc/sixSchoolsCompendium';
import { veinFindingBell } from '../../items/misc/veinFindingBell';
import { ninefoldReservoirPill } from '../../items/pills/consumablePills/ninefoldReservoirPill';
import { threefoldFoundationRecipes } from '../../items/recipes/threefoldFoundation';
import { nineMountainWard } from '../../items/talisman/nineMountainWard';
import { treasureSlips } from '../../items/tokens/treasureSlips';
import { pairedSchoolsManual } from '../../items/misc/pairedSchoolsManual';
import { fistBlossomMeridianOpeningTwinVow } from '../../items/talisman/twinVowTalismans';

/**
 * Slip stacks to deduct per realm to pay `cost` on the `realm` floor. The
 * current floor plus higher realms can be combined (issue #11245), spending
 * the cheapest slip first.
 */
export const getVaultPaymentPlan = (
  realm: Realm,
  cost: number,
  balance: (realm: Realm) => number,
): Record<Realm, number> => {
  const usableRealms = realms.slice(realms.indexOf(realm));
  const total = usableRealms.reduce((sum, candidate) => sum + balance(candidate), 0);
  if (total < cost) {
    return {} as Record<Realm, number>;
  }

  const plan: Partial<Record<Realm, number>> = {};
  let remaining = cost;
  for (const candidate of usableRealms) {
    if (remaining <= 0) break;
    const take = Math.min(balance(candidate), remaining);
    if (take > 0) {
      plan[candidate] = take;
      remaining -= take;
    }
  }
  return plan as Record<Realm, number>;
};

/** Returns the lowest slip tier used by the payment plan, or undefined if unaffordable. */
export const getVaultPaymentRealm = (
  realm: Realm,
  cost: number,
  balance: (realm: Realm) => number,
): Realm | undefined => {
  const plan = getVaultPaymentPlan(realm, cost, balance);
  return realms.find((candidate) => plan[candidate] > 0);
};

const favourOffering = (realm: Realm): VaultOffering => {
  const amount = getNumericReward(1200, realm, 'Late');
  return {
    id: 'sectFavour/' + realm,
    displayName: tr('{amount} Sect Favour', { amount }),
    loreDescription: tr(
      'You receive {amount} Sect Favour for each {slip} you hand in.',
      { slip: treasureSlips[realm].name, amount },
    ),
    cost: 1,
    rewards: [],
    repeatableFavour: amount,
  };
};

export const sectTreasureVault: VaultBuilding = {
  kind: 'vault',
  slips: treasureSlips,
  itemPool: {
    mundane: [favourOffering('mundane')],
    bodyForging: [
      {
        id: "Xuanzang's Formation Set",
        displayName: "Xuanzang's Formation Set",
        loreDescription:
          'This set belonged to Xuanzang, a formation master of the Nine Mountain Sect who protected its miners at Yinying. During a collapse, he used its blade and bell to hold back beasts while the miners cleared an exit. The sect placed the complete set in the vault after the parts repeatedly returned to his core instead of being lost in the fighting.\n\nA faint pull runs between the core and its two companions when you bring your qi near them. The bell gives a note so low you feel it in your teeth, and the blade trembles before both settle toward the core again. Xuanzang must have trusted that pull in the dark passage.',
        cost: 3,
        rewards: [
          { name: returningFormationCore.name },
          { name: formationBlade.name },
          { name: formationBell.name },
        ],
      },
      {
        id: 'Threefold Foundation Recipes',
        displayName: 'Threefold Foundation Recipes',
        loreDescription:
          'These six recipes were withdrawn from the sect library after a disciple took a fourth Threefold pill and damaged their meridians. The infirmary bound the formulas into one case so that every dose could be counted across the entire set. The case entered the vault under that restriction.\n\nThe case smells of bitter roots and sealing wax. Reading one formula makes you think of clearer sight, another of stronger sinews, and a third of a deeper reservoir for qi. Your attention keeps returning to the damaged fourth entry in the shared ledger.',
        cost: 5,
        rewards: threefoldFoundationRecipes.map((recipe) => ({ name: recipe.name })),
      },
      {
        id: rustedMonkeyKingsStaff.name,
        displayName: rustedMonkeyKingsStaff.name,
        loreDescription:
          "This staff was recovered by a sect patrol from a ruined roadside shrine, where it lay across the hands of a stone monkey. The forge marked it for scrap until a smith uncovered a crowned monkey beneath the rust. Its maker's mark earned it a place in the vault while the smiths searched for a way to restore it.\n\nRust grits your fingers, and the iron feels dull and stubborn in your grip. Yet the crowned monkey carved into it holds a staff small enough to hide in a sleeve. You turn the weight in your hands, trying to imagine this length of iron fitting there.",
        cost: 1,
        rewards: [{ name: rustedMonkeyKingsStaff.name }],
      },
      {
        id: redoubledAssaultArmour.name,
        displayName: redoubledAssaultArmour.name,
        loreDescription:
          'This armour was commissioned after a sect disciple lost a tournament bout by sheltering behind a barrier until it broke. The revised plates were worn in a winning rematch that joined defence to immediate attack. Both results are stitched into the lining, and the armoury preserved the piece as the model for that fighting method.\n\nStanding near the armour, you feel a weight settle across your chest as though bracing for a blow. When you draw an arm back to strike, warmth travels to your wrist, and a cooler pressure returns as you lower it. You think of answering each defence with an attack.',
        cost: 4,
        rewards: [{ name: redoubledAssaultArmour.name }],
      },
      {
        id: convergingJadeCauldron.name,
        displayName: convergingJadeCauldron.name,
        loreDescription:
          "This cauldron was commissioned by the sect's refining hall after an early fusion ruined a rare medicine. Its first tally records a replacement batch brought to completion through careful refinement. The vessel was kept as an example of that method, with a later failed batch still burned into its copper ring.\n\nA gentle current of qi sent through the empty cauldron comes back to your hands a little stronger and a little faster. Push too sharply, and the hum under the rim breaks off at once. The blackened mark on the copper makes the refining hall's caution easy to understand.",
        cost: 2,
        rewards: [{ name: convergingJadeCauldron.name }],
      },
      favourOffering('bodyForging'),
    ],
    meridianOpening: [
      {
        id: veinFindingBell.name,
        displayName: veinFindingBell.name,
        loreDescription:
          'This bell helped sect surveyors recover an ore seam sealed by a collapse at Yinying Mine. They carried it through neighbouring shafts and opened a new passage where its sound grew strongest. The mine sent the bell to the vault after the seam was mapped.\n\nTurn the bell slowly and one note lingers longer than the others. It deepens when you face the stone wall, though nothing on that wall catches the eye. After hearing it, you find yourself wondering what the miners heard before they chose where to cut.',
        cost: 1,
        rewards: [{ name: veinFindingBell.name }],
      },
      {
        id: sixSchoolsCompendium.name,
        displayName: sixSchoolsCompendium.name,
        loreDescription:
          "This compendium was assembled by the sect Loremaster, the keeper of its historical records. A miner's shift ledger, an orchard healer's testimony, and four other accounts preserved techniques that their practitioners never taught in the training halls. The finished collection was placed in the vault to keep all six accounts together.\n\nMine dust and pressed leaves have worked into the binding. The miner's cramped account makes your feet shift into his position before you notice, while the healer's notes slow your hands over the next page. By the end, you are testing movements from all six schools.",
        cost: 4,
        rewards: [{ name: sixSchoolsCompendium.name }],
      },
      {
        id: nineFatesFlameII.name,
        displayName: 'Nine Fates Flame',
        loreDescription:
          "This flame was wagered by a visiting brewer against a sect recipe during a refining contest. The brewer spoiled eight batches before the ninth held, but the sect's refiner finished first and claimed the flame. The sect keeps the contest tally beside it. Eight spoiled batches fill the brewer's column, and his successful ninth appears below the sect refiner's finish.\n\nIts heat comes in uneven pulses. Each time one tongue gutters, the next pulse feels steadier against your skin, until the pale centre holds without wavering. You think of the brewer tending eight ruined batches beside this same changing heat.",
        cost: 3,
        rewards: [{ name: nineFatesFlameII.name }],
      },
      {
        id: fistBlossomMeridianOpeningTwinVow.name,
        displayName: 'Twin Vow Talisman',
        loreDescription:
          'This talisman was made when the Nine Mountain Sect chiefly taught Fist and Blossom Arts. Its instructors used the paired rings for disciples who committed to both schools. The talisman remained in the vault after the sect began teaching all six, with its original vow still set in place.\n\nYour qi takes two easy paths around the rings. When you try to follow a third, the current catches at the rim and goes still. Turning one ring changes which path answers your touch, and you begin to understand why the old teachers called the choice a vow.',
        cost: 2,
        rewards: [{ name: fistBlossomMeridianOpeningTwinVow.name }],
      },
      {
        id: guardianSpiritBell.name,
        displayName: guardianSpiritBell.name,
        loreDescription:
          'This bell holds a golden tiger once listed as a companion in the sect patrol rolls. When its keeper died, the tiger was bound to the bell so it could accompany another disciple beyond the mountain gates. The patrol book and bell were placed in the vault together.\n\nThe bronze warms in your palm before the clapper moves. Its note carries a low growl that seems to come from beside you, and you glance toward the doorway before remembering where the tiger waits. For a moment, you expect another set of footsteps to follow yours.',
        cost: 5,
        rewards: [{ name: guardianSpiritBell.name }],
      },
      favourOffering('meridianOpening'),
    ],
    qiCondensation: [
      {
        id: ninefoldReservoirPill.name,
        displayName: ninefoldReservoirPill.name,
        loreDescription:
          'This pill was made by sect apothecaries for cultivators left with several injuries after a failed breakthrough. Their trial ledger records one successful dose, followed by a warning that the treatment must not be repeated. The finished pill was sealed in the vault instead of issued through the infirmary.\n\nA cool medicinal scent escapes the box when you lift its lid. It clears your nose, then leaves a faint prickling in your eyes, limbs, and abdomen. The apothecary marked all of those places in the trial ledger, but the warning beside the single recorded dose stops you from reaching closer.',
        cost: 5,
        rewards: [{ name: ninefoldReservoirPill.name }],
      },
      {
        id: bankedFurnaceScroll.name,
        displayName: bankedFurnaceScroll.name,
        loreDescription:
          'This scroll is a sect copy of records recovered from a refining hall outside old Shucheng. After the collapse of the empire founded by Dong Tiang, the progenitor of Blossom Arts and alchemy, that hall lacked the fuel to keep its furnaces running. Its workers preserved heat from one stage of a craft to finish the next, and the sect copied their method from the abandoned hall.\n\nThe paper warms beneath your fingers as you trace a circuit, then cools where the next one begins to glow. The warmth reaches your hand again at the final diagram. You think of a worker drawing on the last heat of a furnace to finish one more vessel.',
        cost: 4,
        rewards: [{ name: bankedFurnaceScroll.name }],
      },
      {
        id: sixPointedFormationScroll.name,
        displayName: sixPointedFormationScroll.name,
        loreDescription:
          'This scroll was the final practice copy of a formation project at Shen Tian Court, the old seat of government and scholarship. Court researchers ruined earlier silk layouts while trying to serve six schools from one core. The Nine Mountain Sect acquired the surviving copy because its own disciples train in all six arts.\n\nA thread of your qi reaches the jade and divides into six distinct tugs. Each one feels familiar from a different school, though all six began beneath the same fingertip. You can see why the court kept trying after so many ruined copies.',
        cost: 4,
        rewards: [{ name: sixPointedFormationScroll.name }],
      },
      {
        id: returningTideArt.name,
        displayName: returningTideArt.name,
        loreDescription:
          'These teaching plates preserve the Returning Tide Art devised by Shen Bingning, a cultivator of the seventh realm in the Nine Mountain Sect. After her disappearance, the sect restricted the art to expert practitioners because its returning qi paths were difficult to control. The plates were sealed in the vault with her name on their blue ties.\n\nA trickle of qi leaves your hand along the first path and brushes your wrist again before you finish tracing it. Another arrives while the first still presses against your skin. Keeping both close takes more care than sending them out.',
        cost: 5,
        rewards: [{ name: returningTideArt.name }],
      },
      {
        id: ashenBellVestments.name,
        displayName: 'Ashen Bell Vestments',
        loreDescription:
          "These vestments were taken when the sect seized a mountain pass held by an independent bell temple. The temple keeper's crest was cut from the collar and replaced with a Nine Mountain claim seal. The robe entered the vault with the other spoils of that campaign.\n\nThe bell sounds once as you lift an arm and again when you let it fall. At those two moments, the cloth draws close against your wrist, then slackens between them. You find yourself imagining a strike on each chime.",
        cost: 2,
        rewards: [{ name: ashenBellVestments.name }],
      },
      favourOffering('qiCondensation'),
    ],
    coreFormation: [
      {
        id: secretAltarMap.name,
        displayName: secretAltarMap.name,
        loreDescription:
          'This survey records a sect compression sanctuary beyond Mountainview Pass. Its caretakers once tended the water channels and sounded the bells when qi pressure rose, but the compound was abandoned. The sect sealed the survey in the vault to keep the paths to its three outer altars from passing into other hands.\n\nThe old wax smells faintly of wet stone. The linen gives beneath your finger at each marked crossing, where it has been folded and opened many times. The bronze ribs press into your palm like keys, and you wonder which of the three places each one will open.',
        cost: 4,
        rewards: [{ name: secretAltarMap.name }],
      },
      {
        id: nineMountainWard.name,
        displayName: nineMountainWard.name,
        loreDescription:
          'This talisman was carried by sect gate wardens during an assault on the mountain approaches. It passed from one exhausted sentry to the next until the gates held. The sect repaired its plates and reserved the ward for disciples assigned to defend the same road.\n\nThe cord scratches your wrist, but a cool pressure gathers just beyond your skin when you feed the talisman qi. A light tap against that pressure scarcely reaches your fingers. As it fades, you feel another layer beginning to gather in its place.',
        cost: 2,
        rewards: [{ name: nineMountainWard.name }],
      },
      {
        id: pairedSchoolsManual.name,
        displayName: pairedSchoolsManual.name,
        loreDescription:
          "A disciple won a sect tournament bout with a strike that began in one school's stance and finished in another. The two instructors who taught those forms each claimed the decisive movement, covering the same practice sheet with corrections. Instructors from the other schools answered with pairings of their own. Four forms survived the trials, and the crowded sheets were stitched into the volume kept here.\n\nYour thumb catches on the raised gold leaf of a puppet rebuilt from its broken outline. A fist stance drives through a lotus marked with fungal growth. Sunlight and moonlight exchange places around a storm ring on the last foldout. Ink from different teachers crosses each seam. As you trace one figure into the next, your feet shift on the vault floor before you notice you have moved.",
        cost: 3,
        rewards: [{ name: pairedSchoolsManual.name }],
      },
      {
        id: returningCycleScroll.name,
        displayName: returningCycleScroll.name,
        loreDescription:
          "This treatise began as a field forge ledger from the era of Te Jinshu, the progenitor who formalised weapon arts and formation craft. Forgelord, a later sect artefact craftsman, found it among the forge's remains and brought it to the vault. He added a practice leaf but left the final field tally hidden beneath soot.\n\nThe copper leaves feel cold until your qi follows the added route. Warmth travels away from your fingertip and returns along a finer line, leaving your hand steady enough to begin another careful measure. The sooty final tally makes you wonder what the old forge chose to count.",
        cost: 5,
        rewards: [{ name: returningCycleScroll.name }],
      },
      {
        id: dropletHandlingManual.name,
        displayName: dropletHandlingManual.name,
        loreDescription:
          'This manual preserves the account of a cultivator trapped beneath a dry well after spending their last qi droplet to kill a beast. The techniques devised while protecting the people sheltering there brought the group out alive. The sect stitched the stained account into the book so the method would survive its author.\n\nThe cover feels cold where your palm rests over the well. Following the first posture when your qi is low brings a faint pulse back to your fingertips. The later turns make you hold that small reserve close before moving again, as the people sheltering below must have done.',
        cost: 4,
        rewards: [{ name: dropletHandlingManual.name }],
      },
      favourOffering('coreFormation'),
    ],
    pillarCreation: [
      {
        id: 'Nine Mountain Channel Shard',
        displayName: 'Confluence Shard Set',
        loreDescription:
          "The Confluence shards are a successful result of the sect's efforts to reproduce formation nodes within cultivation pillars. Their creation draws upon the qither beneath our mountains and the mother flame, extending the uses of both beyond the methods inherited from our predecessors.\n\nThe shards sit cold against your palms, with rough crystal giving way to a smooth junction where each branch meets its stem. Bringing a pair close makes a faint pressure gather between them. You separate your hands and feel it draw towards each stem, imagining the branches of your pillar feeding that same meeting point.",
        cost: 5,
        rewards: confluenceShards.map((shard) => ({
          name: shard.name,
          stacks: shard.maxInstances,
        })),
      },
      {
        id: threeSchoolsManual.name,
        displayName: threeSchoolsManual.name,
        loreDescription:
          "This Yichan-era manuscript records an attempt to discover the principles shared by all six schools. The three-school forms within remain an invitation to further research, preserved for disciples who aspire to add to the teachings they inherit.\n\nThe paper rasps beneath your thumb as you follow a practice figure across the page. A familiar movement takes an unexpected turn where another school's instructions enter it. Following the third set makes you adjust your breathing and begin again. You return to the figure's starting position, trying to hold all three parts together.",
        cost: 3,
        rewards: [{ name: threeSchoolsManual.name }],
      },
      {
        id: "Mountain Warden's Regalia",
        displayName: "Mountain Warden's Regalia",
        loreDescription:
          "The mountain wardens bore this regalia against beasts whose strength exceeded their own. Their defence of the sect earned these disputed arts a place among its treasures, and the complete set is offered to those prepared to continue that duty.\n\nThe robe presses firmly against your forearm when you brace it, and the staff sends a sharp vibration through your grip as your qi reaches its head. Bringing the seal close makes the pressure around your wrist falter. You think of the warden enduring another blow while working through the beast's protection.",
        cost: 4,
        rewards: [mountainWardensRobe, mountainWardensTalisman, mountainWardensStaff].map(
          (item) => ({ name: item.name, hiddenPotential: item.minimumPotential }),
        ),
      },
      {
        id: ninefoldPillarPill.name,
        displayName: ninefoldPillarPill.name,
        loreDescription:
          "The Ninefold Pillar Pill is reserved for disciples whose foundations have endured the sect's recommended compressions. Its refinement at the sect is an investment in those who have proven able to bear the next stage of cultivation.\n\nA sharp medicinal scent reaches you as the box opens. It clears your nose and leaves a warmth behind your eyes, followed by a faint tightening beneath your ribs. The care the alchemists took to produce such a treasure is plain to see.",
        cost: 5,
        rewards: [{ name: ninefoldPillarPill.name }],
      },
      {
        id: resonantMeditationRoom.name,
        displayName: resonantMeditationRoom.name,
        loreDescription:
          "This chamber was developed as the sect brought the teachings of different schools into its cultivation halls. Its design allows their specialised rooms to work together, and remains a privilege of disciples entrusted with the sect's methods.\n\nYour finger follows a channel from one chamber into the next. At their junction, two fine routes turn towards the coordinating room before returning to the outer walls. You trace the route through a second chamber and recognise the same arrangement, picturing where it could join the rooms of your own house.",
        cost: 4,
        rewards: [{ name: blueprintMap[resonantMeditationRoom.name].name }],
      },
      favourOffering('pillarCreation'),
    ],
    lifeFlourishing: [favourOffering('lifeFlourishing')],
    worldShaping: [favourOffering('worldShaping')],
    innerGenesis: [favourOffering('innerGenesis')],
    soulAscension: [favourOffering('soulAscension')],
  },
};
