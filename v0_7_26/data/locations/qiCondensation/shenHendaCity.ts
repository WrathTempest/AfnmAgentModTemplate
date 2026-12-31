import { fourBladesInAccordManual } from '../../manuals/worldManuals/fourBladesInAccord';
import auctionEmblemIcon from '../../../assets/ui/location/buildings/auction.png';
import verdigrisHouseEmblemIcon from '../../../assets/ui/location/buildings/verdigris-house.png';
import shenHendaCitySceneImage from '../../../assets/locations/isometric/shenHendaCity.jpg';
import { GameLocation } from '../../../types/location';
import { chenmaiAuctionName, shenHendaCityName, verdigrisHouseName } from '../locationNames';
import { refuseShower } from './refuseShower';
import { shenTianCourt } from '../pillarCreation/shenTianCourt';

import icon from '../../../assets/locations/icon/shenHendaCity.png';
import bg from '../../../assets/locations/bg/shenHendaCity.png';
import { shenHendaSectBranch } from './shenHendaSectBranch';
import { distillationVialIII, distillationVialIV } from '../../items/material/distillationVial';
import { fruitsIII, fruitsIV } from '../../items/fruit/fruits';
import { shardsIII, shardsIV } from '../../items/technique/shard';
import {
  distillationVialIIIRecipe,
  distillationVialIVRecipe,
} from '../../items/recipes/material/distillationVialRecipe';
import {
  copperedgePillIIIRecipe,
  copperedgePillIVRecipe,
} from '../../items/recipes/pill/copperedgePillRecipe';
import {
  pulseHealPillRecipeIII,
  pulseHealPillRecipeIV,
} from '../../items/recipes/pill/pulseHealPillRecipe';
import { brutalFistRobeIIIRecipe } from '../../items/recipes/clothing/brutalFistRobeRecipe';
import { controlPillMap } from '../../items/pills/craftingPills/controlPill';
import { intensityPillMap } from '../../items/pills/craftingPills/intensityPill';
import { poolPillMap } from '../../items/pills/craftingPills/poolPill';
import { deadlyEyePillMap } from '../../items/pills/combatPills/deadlyEyePill';

import { greaterPowerTalismanIIIRecipe } from '../../items/recipes/talisman/powerTalismanRecipe';
import { fallenStarshard } from '../../items/material/fallenStarshard';
import { skyfallBowRecipe } from '../../items/recipes/artefact/skyfallBowRecipe';
import { transportSwordMap } from '../../items/mount/transportSword';
import { caifengRobes, caifengRobesPlus } from '../../items/clothing/caifengRobes';
import { theDistillingFurnaceArt } from '../../items/condensationArt/theDistillingFurnaceArt';
import { chenmaiAuctionEvent } from '../../events/chenmaiAuctionEvent';
import { shenHendaTransportSeal } from '../../items/transportSeals/shenHendaTransportSeal';
import { eruptingDensityFormationMap } from '../../items/formation/qiDensity/eruptingDensityFormation';
import { blueprints } from '../../items/blueprints/blueprints';

import houseBackground from '../../../assets/screens/house/goldenAbode.png';
import { getBreakthroughQi, getRealmQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { Checkroom } from '@mui/icons-material';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import {
  forgelordBook1Opened,
  shenHendaHouseBoughtMonth,
  shenTianCourtUnlocked,
  tapestryTranslated,
} from '../../quests/questFlags';
import { gateOfSlaughter } from '../coreFormation/gateOfSlaughter';
import { shenHendaAlchemyTips } from '../../encounters/shenHendaAlchemyTips';
import { shenHendaSlumAssistance } from '../../encounters/shenHendaSlumAssistance';
import {
  shenHendaFriendlyDuelsIII,
  shenHendaFriendlyDuelsIV,
} from '../../encounters/shenHendaFriendlyDuels';
import { madam } from '../../characters/madam';
import { faiXian } from '../../characters/faiXian';
import {
  energetic,
  hairTrigger,
  lovesPassionate,
  lovesRough,
  lovesTender,
  painTolerant,
} from '../../dualCultivation/intimateTraits';
import { konLeng } from '../../characters/konLeng';
import { meiMei } from '../../characters/meiMei';
import { paiLeng } from '../../characters/paiLeng';
import { slayerGuild } from '../../guilds/slayerGuild';
import { alchemyGuild } from '../../guilds/alchemyGuild';
import { auctionItemPool } from '../../auction/itemPool';
import { auctionCalendarEvent } from '../../calendar/auctionEvent';
import { auctionCompleteFlag } from '../../flags/auctionFlags';
import { nobleRivalWomanAbducted } from '../../encounters/nobleRivals';
import { shenHendaCityExaltedFlag } from '../../events/exaltedTrigger/exaltedflags';
import { itemMap } from '../../items/items';
import { shroudPosition } from '../../techniques/none/formations/QC/shroudPosition';
import { invokeResonance } from '../../techniques/none/formations/QC/invokeResonance';
import { redirectionTalismanRecipe } from '../../items/recipes/talisman/redirectionTalismanRecipe';
import { inscriptionRobeIIIRecipe } from '../../items/recipes/clothing/inscriptionRobeRecipe';
import { beishiJiCompanionEncounter } from '../../encounters/beishiJiDuoEncounter';
import {
  shenHendaAlchemistBuyerCF,
  shenHendaAlchemistBuyerQC,
} from '../../events/exaltedTrigger/shenHendaAlchemistBuyer';
import { jadeVisagePill } from '../../items/pills/consumablePills/jadeVisagePill';
import {
  shenHendaDefenseTrial,
  shenHendaOpenStreet,
  shenHendaWardPetition,
} from '../../encounters/shenHendaLifeFlourishing';
import { tr } from '../../../util/translation';
import iconAsset from '../../../assets/locations/icon/MeditativeImmortality.png';
import { shenHendaAltarUnlocked } from '../../flags/unlockFlags';

export const shenHendaCity: GameLocation = {
  locationArt: shenHendaCitySceneImage,
  name: shenHendaCityName,
  battleArena: 'cityBrick',
  description:
    'The great city of Shen Henda stands as the beating heart of the realm, and awe-inspiring sight that is only overshadowed by its floating sister shrouded above it in the clouds. Thousands upon thousands of cultivators live, work, fight, and die within its walls, ruled over by the noble families residing in the skies above.',
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'Market',
  size: 'normal',
  reputationName: shenHendaCityName,
  position: { x: -221, y: -2584 },
  events: [
    shenHendaAlchemyTips,
    shenHendaSlumAssistance,
    shenHendaFriendlyDuelsIII,
    nobleRivalWomanAbducted,
    shenHendaFriendlyDuelsIV,
    beishiJiCompanionEncounter,
    shenHendaAlchemistBuyerQC,
    shenHendaAlchemistBuyerCF,
    shenHendaWardPetition,
    shenHendaOpenStreet,
    shenHendaDefenseTrial,
  ],
  unlocks: [
    {
      location: refuseShower,
      condition: '1',
      distance: 0,

      waypoints: [{ x: 10, y: -2328 }, { x: 160, y: -2287 }, { x: 238, y: -2249 }, { x: 272, y: -2324 }, { x: 267, y: -2403 }],
    },
    {
      location: shenHendaSectBranch,
      condition: '1',
      distance: 0,

      waypoints: [{ x: -135, y: -2335 }, { x: -217, y: -2249 }, { x: -300, y: -2322 }, { x: -338, y: -2377 }],
    },
    {
      location: gateOfSlaughter,
      condition: '1',
      distance: 0,

      waypoints: [{ x: -63, y: -2641 }, { x: -36, y: -2697 }],
    },
    {
      location: shenTianCourt,
      condition: shenTianCourtUnlocked,
      distance: 0,

      waypoints: [
        { x: 70, y: -2696 },
        { x: 168, y: -2759 },
      ],
    },
  ],
  buildings: [
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          ...fruitsIII.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: poolPillMap.qiCondensation.name, stacks: 5 },
          { name: controlPillMap.qiCondensation.name, stacks: 3 },
          { name: intensityPillMap.qiCondensation.name, stacks: 3 },
          { name: distillationVialIII.name, stacks: 15 },
          { name: distillationVialIIIRecipe.name, stacks: 1 },
          { name: copperedgePillIIIRecipe.name, stacks: 1 },
          { name: pulseHealPillRecipeIII.name, stacks: 1 },
          { name: brutalFistRobeIIIRecipe.name, stacks: 1 },
          { name: greaterPowerTalismanIIIRecipe.name, stacks: 1 },
          { name: skyfallBowRecipe.name, stacks: 1 },
          { name: deadlyEyePillMap.qiCondensation.name, stacks: 2 },
          { name: transportSwordMap.qiCondensation.name, stacks: 1, valueModifier: 2 },
          { name: caifengRobes.name, stacks: 1 },
          { name: shenHendaTransportSeal.name, stacks: 5, valueModifier: 2 },
          { name: eruptingDensityFormationMap.qiCondensation.name, stacks: 1 },
          { name: blueprints.find((e) => e.room.kind === 'teleport')!.name, stacks: 1 },
          { ...itemMap[shroudPosition.name], stacks: 1 },
          { ...itemMap[invokeResonance.name], stacks: 1 },
          { name: jadeVisagePill.name, stacks: 1 },
        ],
        coreFormation: [
          ...fruitsIV.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIV.map((e) => ({ name: e.name, stacks: 5 })),
          { name: poolPillMap.coreFormation.name, stacks: 5 },
          { name: controlPillMap.coreFormation.name, stacks: 3 },
          { name: intensityPillMap.coreFormation.name, stacks: 3 },
          { name: distillationVialIV.name, stacks: 15 },
          { name: distillationVialIVRecipe.name, stacks: 1 },
          { name: copperedgePillIVRecipe.name, stacks: 1 },
          { name: pulseHealPillRecipeIV.name, stacks: 1 },
          { name: deadlyEyePillMap.coreFormation.name, stacks: 2 },
          { name: transportSwordMap.coreFormation.name, stacks: 1, valueModifier: 2 },
          { name: caifengRobesPlus.name, stacks: 1 },
          { name: eruptingDensityFormationMap.coreFormation.name, stacks: 1 },
          ...auctionItemPool.qiCondensation
            .filter((e) => e.item.kind === 'recipe')
            .map((e) => ({ name: e.item.name, stacks: 1 })),
        ],
        pillarCreation: [
          ...auctionItemPool.coreFormation
            .filter((e) => e.item.kind === 'recipe')
            .map((e) => ({ name: e.item.name, stacks: 1 })),
        ],
        lifeFlourishing: [
          ...auctionItemPool.pillarCreation
            .filter((e) => e.item.kind === 'recipe')
            .map((e) => ({ name: e.item.name, stacks: 1 })),
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: fourBladesInAccordManual.name, stacks: 1, reputation: 'respected' },
          { name: fallenStarshard.name, stacks: 1, reputation: 'respected' },
          {
            name: theDistillingFurnaceArt.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 3,
          },
          {
            name: redirectionTalismanRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2.5,
          },
          {
            name: inscriptionRobeIIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2.5,
          },
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.5,
      refreshMonths: 3,
    
      position: { x: 0.37483736513151167, y: 0.7008498810649789 },
},
    {
      kind: 'herbField',
      condition: `${shenHendaCityExaltedFlag} == 1`,
    
      position: { x: 0.7027047319000823, y: 0.7865637121310582 },
},
    {
      kind: 'custom',
      borderKind: 'market',
      name: chenmaiAuctionName,
      icon: auctionEmblemIcon,
      condition: '1',
      calendarEventName: auctionCalendarEvent.name,
      notificationCondition: `${auctionCompleteFlag} != month`,
      eventSteps: chenmaiAuctionEvent,
    
      position: { x: 0.7264381179271737, y: 0.295705586087271 },
},
    {
      kind: 'library',
      title: 'Lower City Archives',
      categories: [
        {
          name: 'Annals of Li Wei',
          condition: '1',
          books: [
            {
              title: 'Fall of the Azurite Empire',
              author: 'Li Wei',
              contents: `In the annals of Linghe history, there is no fall as great and sudden as that of the Azurite Empire of Te Jinshu. Rising in a meteoric fashion in the year 2312 after Gian Ascension, hammered into existence by the overwhelming power of Te Jinshu himself, it reigned supreme for nearly two millennia. The empire's fall, however, was as swift and brutal as its rise, coming swift on the heels of the ascension of its founder.

              The seeds of its fall were sown long before Te Jinshu's ascension. As with many dynasties, the very strength that forged their empire became the harbinger of their downfall. Te Jinshu's unparalleled weapon arts, his armies of metal puppets and swarms of dancing weapons, created a realm that relied heavily on his singular presence and power. Little effort had been put to raising the individual strengths of his disciples and successors, and Te Jinshu's own policy of executing anyone who tried to reach beyond the sixth realm, left the empire weak.

              Upon Te Jinshu's ascension, a power vacuum ensued. His immediate successor, Hong Jinshu, was a competent cultivator but lacked the brutality and strategic acumen of his predecessor. The empire's borders, once secured by Te Jinshu's fearsome weaponry, began to be tested by sects, cultivators, and beasts alike. The most deadly of these attackers was the Heavenly Crane Sect, a formidable power in the neighbouring realm that saw an opportunity to expand its influence. Led by the cunning strategist Bai Xue, they launched a series of calculated assaults on the Azurite Empire's weakened borders, shattering many of the iron fortresses that had once kept the frontiers safe.

              Internal strife further hastened the decline of the Empire. The Gian, long suppressed by the power of Te Jinshu, never forgot the heights that they'd held in the days before his rise. With the emperor gone, they began to flex their political muscles, stirring unrest and gathering supporters to their cause. Yet for every supporter the Gian won, another rallied to the Jinshu in the belief that they ruled by divine mandate. The two sides clashed violently.

              Further problems struck the floundering empire. As much as Te Jinshu had been a brutal ruler over the cultivators of the empire, he had been well-loved by the commonfolk. Many of the puppets he had constructed had been dedicated to working the fields of the realm, and acting as the muscle that kept the empire's infrastructure running. With his ascension, the puppets stopped, with no cultivators powerful enough in the newly spread weapon arts to take up the slack. Crops quickly began to wither, and famine struck the outlying regions. Once-thriving cities and fortresses, now bereft of adequate food supplies and spiritual nourishment, fell into decay.

              The final blow came from an especially large wave of beasts. A threat that had long since been forgotten, as Te Jinshu's weaponry would wipe out any of their number long before they could harm the citizens of the empire. With the empire's borders weakened, the beasts surged forth, destroying everything in their path. The Jinshu were forced to turn to the other families and sects of power, sacrificing the remainder of their influence in a bid to stem the tide. This alliance stopped the wave of beasts, but it was too late for the empire.

              In the year 157 after Jinshu Ascension, the Azurite Empire was officially disbanded, replaced by a coalition of the Gian, the Jinshu, the Nine Mountain Sect, and the Reaving Blade Sect. A new era had begun, one where the power of the Jinshu was no longer absolute. Yet, the legacy of Te Jinshu endures. His weapon techniques remain one of the deadliest one can wield, and the artefacts he forged continue to be revered and sought after by cultivators across the realms. The fall of the Azurite Empire serves as a poignant reminder of the impermanence of power and the necessity for balance in all things, of the dangers of dependence on one central figure, no matter how powerful. For it is only as a collection, as a society, that stability can be achieved.`,
            },
            {
              title: 'The Absent Empress of the Sky',
              author: 'Li Wei',
              contents: `The Gian Empire faced its greatest challenges not in its founding, but in the consolidation of its power. Rising to prominence on the back of the rise of its progenitor, Diao Gian, it quickly unified the continent with the promise of her protection and the threat of her retribution. A power that would have been a conclusive aspect in forming its foundation, if not for Diao Gian's own disinterest in the actions of her family and the empire they had built.

              A powerful family even before her rise to the ninth realm, the Gian had long been a force to be reckoned with. Masters of the fist and blood arts, they had maintained a core position in the Linghe political landscape since time immemorial. The grandmother of Diao Gian, Mei Gian, had been considered the premier master of those in the seventh realm for centuries, and when her granddaughter surpassed her she was quick to leap on the opportunity.

              Mei Gian moved fast. With the combined might of her own strength and that of Diao Gian's siblings, Feng Gian and Yu Gian, she quickly sought alliances with the other powerful sects and the other families of the realm. The Nine Mountain Sect, the Reaving Blade Sect, the Jade Serpent Clan, and the Crimson Lotus Sect all quickly fell into line, and the Gian Empire was born with Diao Gian as its Empress.

              Yet, even before the empire was truly formed, Diao Gian withdrew. She had no interest in its day-to-day running, nor in the politics that had formed it. In fact, Mei Gian was the empress in all but name, enforcing her own rule with an iron fist. Diao Gian herself was barely seen, disappearing for centuries at a time to adventure through the untouched ruins on the upper limits of the world, those that only the rare cultivators of the eighth and ninth realms would dare to tread.

              Soon, such absence would become acutely felt by the powerhouses that had agreed to the empire's founding. They had agreed to bow to Diao Gian, a ninth realm cultivator far beyond their reach, not to Mei Gian, a peer in the seventh realm. The Gian, however, were no fools. They understood that to maintain their hold on the realm, something needed to be done.

              It is unknown if the arrival of the Thunder Drake was fate or due to the machinations of Mei Gian. As a colossal spirit beast with the power to command the storms that raged over the eastern sea, its arrival in the eastern provinces claimed countless lives. A threat that the empire, the sects, and all the other powerhouses of the realm were powerless to resist. Then, Diao Gian emerged from her seclusion. A single bolt was all it took to slay the beast, a bolt larger than a castle and so bright it was seen from the farthest reaches of the realm. Then, she vanished once more, but the message had been delivered. The Empress of the Sky was watching, no matter how far away she might seem.

              Quick to consolidate the power of the Gian Empire, Mei Gian used the event to her advantage. She declared that the Gian family would be the first line of defense against the spirit beasts, but that the other sects and families would be expected to contribute to the defense of the realm. A spate of marriages quickly followed,  such as the union of Yu Gian to the heir of the Jade Serpent Clan, ensuring a formidable network of loyal allies. A union that formed barely in time for the next threat to befall the empire.

              The Crimson Lotus Sect, professed true inheritors of the progenitor of blood Ru Gong, attacked. Betting their lives that Diao Gian only emerged due to the attack of a spirit beast, they struck at the heart of the Gian Empire, seeking to dethrone Mei Gian and take the empire for themselves. Yet Feng Gian, ever the strategist, had anticipated their ambitions. Through a network of spies and informants, he spread conflicting reports of Mei Gian's whereabouts to the would-be-attackers, including a number of supposed vulnerabilities they scrambled to exploit. Walking their forces straight into a trap.

              Yet, they were not a foe to be underestimated. Despite being off balance and stretched thin, the blood techniques the Crimson Lotus employed were devastatingly powerful, and the fanatical dedication of its disciples to the goals of its leader was unmatched. Quickly, it was revealed that the sect was something far more sinister than anyone had believed. A demonic sect, utilizing arts that sacrificed the lifeforce and souls of others. The Gian were then the ones caught off balance, and quickly overwhelmed. A situation that would have been the end of the empire, if not for the empress herself.

              Once again, the skies over the empire lit up with a brightness that left thousands blinded for the rest of their lives. Every single member of the Crimson Lotus, their leaders, and their holdings, were obliterated in a single strike. The Empress of the Sky had returned to save her empire once more. Though she would vanish quickly after, the message was clear. The Gian Empire was hers, and she would not allow it to fall.

              Thus, the Gian Empire's legacy was forged in the crucible of adversity. It was a legacy of strategic brilliance, martial prowess, and the unyielding strength of a family bound by their matriarch's silent but ever-present influence. The Absent Empress of the Sky, through her rare but mighty displays of power, left an indelible mark on the realm, her legend living on in the annals of history and the hearts of her people.`,
            },
            {
              title: 'The Celestial Court',
              author: 'Li Wei',
              contents: `The Yichan Court, established by the venerable Celestial Emperor Lu Bu Lin, stood as one of the most enduring institutions in the history of Linghe. Formed to provide structured and stable governance for the expansive Celestial Empire, the Yichan Court was a paragon of bureaucratic efficiency and ritualistic grandeur. However, its history was marked by periods of prosperity and decline, reflecting the whims of the procession of Empress Consorts that graced the Celestial Emperor's side, all culminating in its eventual collapse after its founders ascension.

              Celestial Emperor Lu Bu Lin, an avid scholar of history, recognized the need for a stable governing body for his burgeoning empire given the dire warning the collapse of the Azurite Empire had left behind. He established the Yichan Court with meticulous care in the year 1830 after Jinshu Ascension, a mere century after his breakthrough to the ninth realm. The court was divided into several branches, each responsible for a specific aspect of governance. The Jade Bureau was tasked with the collection and management of taxes and tributes, ensuring the empire's wealth was adequately redistributed to support infrastructure and the imperial treasury. The Emerald Archive, custodians of the empire's vast knowledge, maintained libraries, schools, and records of all scholarly works. The Crimson Guard, the military arm of the court, was responsible for the defense of the empire and the enforcement of imperial edicts. The Sapphire Council, comprising the emperor's closest advisors, provided counsel on matters of state and ensured the implementation of policies. Lastly, the Ivory Tribunal served as the judicial system, overseeing law enforcement and adjudicating disputes and crimes.

              Over the centuries, the branches of the Yichan Court experienced periods of prominence and decline. The Jade Bureau, initially the most powerful branch due to its control over finances, faced decline during the reign of Empress Consort Xuanzong, who introduced reforms that decentralized economic control to curb corruption. However, it regained its influence under Empress Consort Xia, who implemented stringent anti-corruption measures and restored its authority. The Crimson Guard's prominence waxed and waned with the empire's military campaigns. During the Warring Sects Period, it became the most influential branch, only to be curtailed during the Peace of the Seven Valleys, when military spending was drastically reduced. The Emerald Archive remained consistently influential, peaking during the Great Advancement, a period of intense scholarly activity and cultural flourishing. The Sapphire Council, always central to governance, similarly saw little fluctuation in power, though a particular coup by a group of powerful court eunuchs nearly lead to its dissolution.

              Despite the fluctuating fortunes of its assorted branches, the Yichan Court remained a cornerstone of the Celestial Empire's governance. Much of this stability was due to the Celestial Emperor's personal involvement in the court's operations. Though he had little interest in the management of the empire as a whole, he took a personal interest in the individuals that made up the court, acting as a core figure in many of the rituals that defined the court's operations. This attention was returned in kind, with the officials that made up its members exhibiting a fanatical loyalty that persisted all the way to their ascension at his side. A loyalty so strong that many accounts say those who took part in the secretive rituals of the court emerged as entirely different people.

              This Yichan Court was not without its controversies, however. The Celestial Emperor's habit of taking multiple Empress Consorts, each with their own court and faction, led to intense rivalries and power struggles within the court. The most infamous of these was the Jade War, a decade-long conflict between the Empress Consorts Xuanzong and Xia that nearly tore the court apart. The Celestial Emperor's refusal to intervene directly in these disputes, instead allowing the court to resolve them through its own mechanisms, was seen as a test of the court's resilience and stability.

              The ascension of the Emperor in the year 2494 after Jinshu Ascension marked the end for the Yichan Court. The loss of Lu Bu Lin himself, alongside the entire central leadership of the court, left the branches in disarray. The Celestial Empire, bereft of its guiding hand, quickly fell into chaos. The branches of the Yichan Court, each vying for control, turned on each other in a series of bloody conflicts that tore the empire apart. Little remains of its former majesty now, only the ruins of its grand palaces and the shadows within the tomb of the emperor. Still, it served as the most stable and enduring ruling body Linghe has seen in its recorded history, and stands as an example for ages to come.`,
            },
            {
              title: 'The Lost Ages',
              author: 'Li Wei',
              contents: `The history of Linghe is long, filled with heroes, empires, discoveries, and wonders. Yet, before the meticulous records that so marked the reign of the Gian and beyond, there are few accounts that have survived. What we know of the time that came before Diao Gian ascended to the ninth realm is a patchwork of myths, legends, and half-remembered tales.

              The grand historian, Sima Wu, is the foremost of our sources about the time of Ying Meihua and Dong Tiang. Yet, his original texts are lost, and only accounts of their contents remain. Furthermore, the texts were reportedly a collation of folktales and second-hand sources, further throwing doubt over the accuracy of their contents. Still, these are the best sources we have, and we can glean some semblance of the truth from them.

              Before the grand empires that marked the rise of the Jinshu and the Gian, it was the time of the sects. Ying Meihua, the master of battle and progenitor of the Fist arts, rose to prominence from one such sect, operating from the remains of the ancient ruins of Shucheng nestled between nine empowered mountains. The qi of the world in those times seems to have been stronger, more vibrant. The spirit beasts that roamed its lands were equally stronger, making up for their lack of numbers with their sheer power. Society huddled around the sects that could protect them, each their own proto-kingdom, living in terror of the arrival of a beast that would wipe them out.

              The arrival of Ying Meihua, and the protection she brought to the world, changed all that. The people could spread out, could build cities and towns, could farm and trade. The sects, once the only power in the world, were forced to adapt to the new reality. Some melded together, losing their original names in favour of focusing on the families that made up their leadership. The Gian, the Fu, the Li'xa, they all reportedly have their origins in the sects of that lost age. Others, like the Nine Mountain Sect, the Reaving Blade Sect, and the Crimson Lotus Sect, instead turned their attention to cultivating a small number of more powerful disciples, becoming an elite organisation of cultivation experts.

              In the time before Ying Meihua the world was different yet. Somewhere between 4000 to 10000 years before Meihua Ascension was the time of Dong Tiang, the progenitor of Blossom. From his capital in Shucheng, he ruled over a treetop city that spanned the entire valley, drawing strength from the raging qi of the nine mountains that surrounded it. Long tendrils of the tree-network wove out from the city, stretching far to the north and west, giving shelter to the roaming tribes that made the land their home. A marvel of power and engineering, all reliant on the techniques of Dong Tiang himself. With his ascension, however, it was all lost, the only remains of such a magnificent place being vague accounts collated in works such as this.

              The time that came before that has even less records that can be drawn from. It is presumed that Ru Gong lived somewhere around 10000 years before Tiang Ascension, but the accounts of his life are so shrouded in myth and legend that it is impossible to draw any definite conclusions. All we can say for sure is that he was the progenitor of the Blood arts, and it gave the people tools with which they could combat the primordial beasts and carve out a niche for themselves in a hostile world. Ru Gong himself was said to have been a brutal tyrant, executing any who would rise to a realm that might threaten him. A reign filled with the blood that became his legacy.

              What came before Ru Gong we do not know for sure. If the primordial beasts were anything like those that reportedly threatened the reign of Ru Gong then life for the people of that time would have been harsh. Nations would have been short-lived, if they managed to form at all. Society would have to have been small and nomadic, following the fluctuations of the qi of the world to the areas that were weakest and safest. Yet, the complexity of the society that Ru Gong ruled over speaks to a rich tapestry of history that we can only guess at. Civilisation does not spring forth from nothing. The truth of it, however, we may never truly know.`,
            },
          ],
        },
        {
          name: 'The Tianfeng Academy',
          condition: '1',
          books: [
            {
              title: 'Journeys at the Edge of Linghe',
              author: 'Li Bao',
              contents: `<b>Chapter 1: Setting Forth from the City of the Sky</b>

              The world of Linghe beckons to those with a wanderer's heart. The great Empress Gian showed us all that the way to true knowledge was to adventure out, and I, like many of my colleagues, set out with a prayer for her divinity to bless me too. My journey began at the academy of Tianfeng. The air was crisp, filled with the whispers of ancient spirits as I bid farewell to the magnificent spires that reach for the heavens. From this center of power and progress, my goal was to traverse the borders of this immense land, to taste the flavours of its diverse cultures and witness the splendour of its varied landscapes.

              <b>Chapter 2: The Jade Forest of the East</b>

              Descending from the highlands, I ventured into the Jade Forest of the East, where verdant canopies stretched endlessly. The air was thick with the scent of blooming magnolias, and the songs of exotic birds echoed through the trees. These forests were home to the elusive Tianglong Clan, known for their mastery of blossom techniques. Their own legends claim a descent from Dong Tiang, though I met such assertions with justified scepticism. I spent several weeks with them, learning the secrets of their herbal medicines and the art of blending into the forest itself. Nights were filled with the glow of bioluminescent plants, casting a magical light on our campfires as elders told tales of legendary warriors and ancient beasts.

              <b>Chapter 3: The Southern Sands of Shiwei</b>

              Leaving the cool embrace of the forests, I travelled southward to the Shiwei Desert, a vast expanse of golden dunes and scorching sun. The desert tribes, known for their endurance and resourcefulness, welcomed me with open arms. My hosts passed me a waterskin before they asked my name. I joined a caravan led by the nomadic Tumar people, crossing the shifting sands on the backs of their sturdy camels. We camped under the star-studded sky, where I learned the ancient practice of reading the stars to navigate the desert's ever-changing landscape. Their legends told that the stars were the ancestors who vanished in the seventh realm, ascending to the sky instead of pushing on to the higher mundane realms. An honour that they all strived for.

              <b>Chapter 4: The Emerald Isles of the West</b>

              From the arid desert, my journey took me to the Emerald Isles off the western coast. This archipelago was a paradise of lush vegetation, crystal-clear waters, and vibrant marine life. The coastal towns were bustling with activity, their harbours filled with the scent of fresh fish and the sound of merchants haggling over pearls and spices. I sailed with the seafaring Feng Clan, known for their unparalleled naval prowess and deep connection to the ocean. Days were spent diving for treasures in the coral reefs, while nights were filled with the haunting melodies of sea shanties sung by the sailors. The islanders' hospitality was boundless, their cuisine a delightful blend of flavours from land and sea. My efforts to seek passage further west, across the sea, was met with polite refusal. They claimed that the waters beyond held only death and despair, and that no one who ventured there ever returned. I would like to one day return to test that claim, but such an expedition would need to wait for another time.

              <b>Chapter 5: The Frostlands of the North</b>

              My final leg took me northward to the Frostlands, a realm of eternal winter where the land was cloaked in snow and ice. The inhabitants, the hardy Bei people, lived in harmony with the harsh environment. Their cities, carved from ice and stone, shimmered like diamonds under the pale sun. The Bei were formidable cultivators, harnessing the cold to forge weapons of unmatched sharpness and durability. I participated in their winter festivals, where the night sky was illuminated by the brilliant auroras, and the air was filled with the sound of drums and chants. The Frostlands were a stark, yet awe-inspiring landscape, where survival required both strength and ingenuity.

              <b>Chapter 6: Return to the Heartland</b>

              After many decades of travel, I returned to the heartland of Linghe, my spirit enriched by the experiences and stories gathered from the continent's edges. Each region, with its unique culture and challenges, had revealed the resilience and adaptability of its people and as I stood once more before the towering spires of Tianfeng I knew that my wanderings had only just begun. The world of Linghe was vast and boundless, and I was eager to explore every corner of its wondrous expanse.`,
            },
            {
              title: 'Voyage into the Unknown',
              author: 'Captain Wei Shen',
              contents: `Our journey began on a crisp autumn morning, the sun rising over the eastern coast of Linghe, casting a golden hue on the bustling port of Yunhai. As captain of the Azure Dragon, I had gathered a crew of seasoned sailors and scholars eager to explore the uncharted waters beyond the Jade Forests. With supplies stocked and spirits high, we set sail into the vast, beckoning sea, leaving behind the familiar shores of Linghe.

              For the first few days, our voyage was uneventful. The sea was calm, and the winds were favourable, carrying us steadily eastward. We encountered pods of playful sea-beasts and schools of shimmering fish, their presence a good omen for our journey. The crew was in high spirits, spending evenings singing sea shanties and sharing tales of maritime adventures. Our ship sliced through the waves with ease, and we marvelled at the beauty of the open ocean, its endless horizon promising adventure.

              As we ventured further from the coast, strange phenomena began to occur. It started with eerie whispers carried on the wind, unintelligible but unmistakably real. The scholars among us suggested they might be echoes from underwater currents or the calls of deep-sea creatures. At night, the sea glowed with an otherworldly luminescence, illuminating our ship with an eerie, pale light. The crew grew uneasy, but we pressed on.

              A week into our journey, we encountered a dense, unnatural fog that enveloped the ship, reducing visibility to mere feet. The air grew cold, and an unsettling silence fell over us. Strange shapes loomed in the fog, and more than once we thought we glimpsed ghostly ships sailing alongside us, only for them to vanish when approached. The mist eventually lifted, but our relief was short-lived. Dark clouds gathered on the horizon, and a violent storm descended upon us with little warning. This was no ordinary tempest. The winds howled with a haunting wail, and the waves rose to monstrous heights, as if trying to swallow the Azure Dragon whole. Lightning crackled in unnatural patterns, illuminating the sky with strange symbols that none of us recognized. The storm seemed almost sentient, targeting our ship with relentless fury. Despite our best efforts, we were tossed about like a leaf in the wind, struggling to maintain control.

              In the eye of the storm, the sea grew inexplicably calm. Our navigator, Li Fang, reported that we had been pulled into a mysterious current, one that defied all known laws of nature. Steadily we were being dragged outwards, towards the unknown. Even stranger yet, the ship was riding lower and lower in the water, as if some unseen force was pulling us beneath the waves. Panic gripped the crew, and I ordered all hands on deck to prepare for the worst. Divers were sent down to see what the cause of this phenomenon was.

              That was when we saw it. A massive, dark figure, lurking deep beneath the waves. A beast of unimaginable size and writhing with twisted proportions. Far too great of a threat for our meagre vessel to face. In a frantic bid for survival, we turned the ship towards the setting sun, hoping to lose the beast in shallower waters. As we retreated, the storm parted, as if inviting us to return to the lands of Linghe. Far too convenient of an occurrence to be random chance. Yet, we did not linger to ponder its implications.

              Exhausted and battered, we finally made our way back to the familiar shores of Linghe. Our ship, damaged and weary, limped back into the port of Yunhai. We had been at sea for less than a month, yet it felt like a lifetime. The crew, once eager and adventurous, was now solemn and reflective. Something of true, unimaginable power lay out there. What wonders that might lie out there to be found no longer seemed so tempting. I fear they may lay undiscovered forever.`,
            },
          ],
        },
        {
          name: 'Collected Writings of the Upper City',
          condition: '1',
          books: [
            {
              title: 'The Heavenly Firmament',
              author: 'Wei Yunfeng',
              contents: `The heavens have long proved to be a source of fascination and inspiration for people throughout recorded history. A great expanse of unlimited power, so close yet always out of reach. The Celestial Emperor Lu Bu Lin was so fascinated with its allure that he developed an entire school of techniques around the strength it represented. Yet few have tried to truly understand exactly what it is, what it represents.

              Much of what is known about the heavens has been gleaned from Lu Bu Lin's musings on the matter during the centuries of his rule, though he did not grace the world with writings of his own. All attempts to replicate his ventures in the millennia since his ascension have been met with failure, as the qi density at such heights has caused any expedition to turn back before even reaching the Laobai Firmasphere. Yet observation with telescopes, and study of the Falling Stars that cause such widespread devastation when they land, have lent much credence to his words.

              Above the great continent of Linghe lies a great stretch of air, filled with clouds, beasts, floating islands, and other oddities. This is the realm of cultivators, easily visitable by any who have the capability to ride a flying sword. This region is also known as the Mortal Firmasphere.

              Above this layer lies the Laobai Firmasphere, a region of dense, yet familiar, qi. The beasts that inhabit its strange ruins are deadly beyond compare, and few have ever ventured into its depths. The origin of those ruins are as a result a mystery, as it is unlikely that any civilisation of the past could have built them. Yet exist they do, and it was here that the Empress Gian was said to have spent most of her years.

              Above the Laobai Firmasphere is the Firmament itself. A sea of pure qi, powerful beyond compare. It is here that the celestial bodies move through, that the stars hang within, and that the qi of the world flows from. The rare material expulsions from this heavenly place are some of the most deadly threats to afflict the surface below, the monstrous and loathsome beasts spilling out from within twisted beyond recognition. More energetic expulsions of the Firmament often manifest as gold lightning, also known as Heavenly Tribulations, and are the source of much power for those foolish cultivators willing to risk harnessing such raw energies.

              Lu Bu Lin's accounts speak of further lands deep within the firmament, of beasts and treasures and wonders beyond compare. Maybe these places are the source of the Falling Stars, or maybe they are the source of the power that the Celestial Emperor wielded. Such answers will remain out of reach until another can breach the seventh wall and rise to the ninth realm.`,
            },
            {
              title: 'Musings on the Nature of Qi',
              author: 'Jun Ping',
              contents: `Qi. The lifeblood of Linghe, the essence that flows through all living things, the source of power and enlightenment. It is the foundation of cultivation, the key to unlocking the mysteries of the universe, the path to ascension. Yet, for all its importance, the nature of qi remains shrouded in mystery, its true origins and properties still a subject of debate among scholars and cultivators alike. From whence does it come? How does it manifest in the world? What are its limits and possibilities? These are questions that have puzzled generations of seekers, and to which we still seek answers.

              There are, however, certain facts that are universally accepted. Qi is a form of energy that permeates the world, existing in all things, from the smallest pebble to the mightiest mountain. Its density and purity vary from place to place and from time to time, slowly shifting and flowing with the passing of the seasons and the ages. It is strongest in the 11th month of each year, before dipping to its lowest point in the 12th. On a more localised scale, it is strongest at dawn and dusk, and weakest at midday and midnight. It is also weakest at the center of Linghe, growing stronger the higher one ascends or the deeper one descends, or the further out on the sea one travels. Of course, even within these general rules there are fluctuations in the qi that give rise to the strange and wonderful phenomena that are so sought after by cultivators.

              Much effort has been put into seeking the answers to what exactly qi is. As a cultivator rises through the realms, their death unleashes more and more qi into the world. A similar phenomenon has been observed on the death of spirit beasts, something that cultivators take full advantage of to quickly accumulate the qi required to achieve a breakthrough. This would lead the careless observer to conclude that qi is the essence of life itself, yet this cannot be the full picture. Inanimate materials such as the minerals found deep below the ground can contain qi in equal quantities, and unleash it in much the same way upon their destruction. Does this mean that rocks have souls too?

              In a series of experiments in the Tianfeng Academy during the Gian Empire, the effects of various densities of qi on a cultivators body were observed. The controversy around the willingness of the participants in this study aside, it did uncover some curious results. A state of full qi-deprivation had little effect on weaker cultivators and spirit beasts, such as those in the Qi Condensation realm and below. However, those in the Core Formation realm and above quickly began to weaken, and in some cases even died, though the lack of participants in the trial above the Core Formation realm meant that the results could not be considered conclusive. The opposite trial, of infusion in a chamber designed to mimic the qi of a higher realm, had far more striking results. Mutations soon occurred in the participants, with the weaker cultivators achieving sudden breakthroughs to the next realm, before twisting and then succumbing to death. Later autopsies revealed much of their blood and internal organs had been replaced with strange, crystalline structures that bore no resemblance to the original materials. Spirit beasts, however, fared far better, with the majority of them surviving the trial and showing no ill effects.

              Later attempts to replicate the findings, but without using living participants, have revealed other strange results. Materials placed within a path of intense qi, or a lower density for a longer period of time, slowly transmute into something else entirely. What exactly the end material will be seems to have been unrelated to the original material, with everything from qi-touched gemstones to technique crystals forming out of the source material of clear quartz. And yet, though these end materials are distinct from one another, they are identical to other samples of that final material uncovered all over Linghe. The researchers concluded that the qi was transmuting it to a new form based on a pattern held elsewhere, though the mechanism of this or where such patterns would be held and communicated from, they could not determine.

              The truth of qi is a mystery that may never be fully unravelled. Research still has a long way to go before it has unveiled the true mechanisms behind the strange substance's workings. Yet, the pursuit of knowledge is a noble one, and the quest to understand the nature of qi is a journey that will continue to inspire generations of scholars and cultivators to come.`,
            },
            {
              title: 'The Path of Ascension',
              author: "Zhuge Li'an",
              contents: `Cultivation. The heart of what gives our world meaning, a perfection for every man, woman, and child to strive for. A path that leads one to the heavens, and the final goal of ascending from this plane into what lies beyond. This work seeks to detail the stages of this ascension, as far as information is available, to better aid those who wish to walk this most perfect of paths to its conclusion.

              All beings of Linghe start off mundane (though there is some dispute of whether spirit beasts behave in the same fashion, as few are seen at realms beyond what is considered their 'natural state'). In this form their bodies are purely physical matter, hosting a soul of qi that gives it animation. Studies have shown that upon death the qi released from a being of this realm's expiry is minor to non-existent, leading many to argue that those in the mundane realm do not fully qualify as beings. Breaking out of this realm is accomplished via a concentrated injection of qi into the body, a process that is often referred to as 'awakening'. This process was historically done by a master of the art, though nowadays a pill has been developed to more easily complete this.

              The first true realm of cultivation is that of Body Forging. In this realm, the cultivator strengthens their body to withstand the denser qi of later realms. Before advancing to Meridian Opening, they reforge chosen parts of that body using primer pills and infusion reagents. The Nine Mountain Sect teaches a sequence of up to three forgings, each applied to a different part. The first uses a Flesh Molding Pill, the second a Flesh Incineration Pill, and the third a Flesh Annihilation Pill. Each forging also requires an infusion reagent suited to the chosen part, and the benefits of forging grow with the strength of that part. One completed forging permits Mortal Shedding, two permit Ashen Rebirth, and three prepare the cultivator for Sparkling Body. A cultivator may advance after one or two, but gathering the materials and enduring all three establishes the finest foundation. Losing control while the primer pill breaks down the chosen body part can be fatal.

              The second realm is that of Meridian Opening. In this realm, the cultivator seeks to open all the meridians in their body, the pathways through which qi flows. Most who take up cultivation already have between one and three open meridians. Body Forging gives them the strength to open more. Without it, the strain would kill them. The methodologies for this breakthrough also tend to be similar, involving the creation of qi-aligned needles to place into the meridians, and then injecting a large amount of qi into the body to force them open.

              Once past the Meridian Opening bottleneck, the cultivator enters the realm of Qi Condensation. In this realm, the cultivator seeks to condense the qi that flows through their body into a more potent form, one that can be manipulated and utilized for a variety of purposes, including powerful techniques and abilities. A variety of condensation arts for this are available throughout Linghe, each depicting a specific way to circulate qi and condense it into droplets.

              These first three realms are commonly known as the 'Material Realms', as they deal with the physical body and the qi that flows through it. The majority of cultivators will never rise beyond this point, accepting the greatly extended lifespan and physical benefits without pushing on to the more dangerous and costly breakthroughs that come beyond. The next three realms are known as the 'Soul Realms', as they deal with the soul and the qi that flows through it.

              Once the cultivator has condensed enough qi, they are able to move on to the next realm, that of Core Formation. In this realm, the cultivator seeks to condense the qi at the heart of their soul to form a core. With the droplets they formed in the preceding realm as a guide the cultivator will go through a series of compressions, layering stronger and stronger shells around their core and forcing it to condense. This process is often referred to as 'forming the pearl', and is a dangerous breakthrough to achieve. The core is the seat of the soul, and any damage to it can result in the death of the cultivator. Many stop before the full pearl is formed, but for those that persist they find the qi they can channel externally greatly increased. This realm also brings with it more threats than a failed breakthrough. At this point in their cultivation journey, a cultivator is partially formed from qi, and their death will result in a release of the substance that can be used by others to further their own cultivation. As a result, Demonic Sects are known to hunt Core Formation cultivators as materials in their own profane breakthroughs.

              The realms beyond this point are less well known, as the few that reach them are close-lipped on the specifics. This author too has not reached them, and so cannot provide a first-hand account. However, some information has been diffused throughout the land over the ages, and a summary of their findings have been collected below.

              Once a core has been formed in the soul of the cultivator, the next realm is that of Pillar Creation. It is said that the cultivator shapes this core into a 'soul pillar', though few can say what the pillar supports. A substance known as 'qither' seems to be related to this act, and many of the cultivators in this realm search the width and breadth of the land for especially potent sources of qi that can be changed to provide a source of it. Heavenly tribulations, parts of the most powerful spirit beasts, meteoric treasures, these all seem to be sought out with a voracious need.

              The next realm beyond is Life Flourishing. Those cultivators that manage to reach this sixth realm are generally a strange folk, even by the standards of cultivators. Disappearing for years to decades at a time, with the rest of their time in the world obsessively focused on the production of some form of life. The living metal puppets of Te Jinshu being one such example. What the breakthrough to the seventh realm entails is unknown, but its difficulty must be immense as very few ever breach the so called 'seventh wall'. Most cultivators who reach the Life Flourishing realm simply stay at the Late stage for centuries, until their eventual sudden vanishing from the world.

              The final three realms beyond are known as the 'Domain Realms'. Very few ever reach this point, and as such the information on what exactly they entail is even less available than that on the 'Soul Realms'. Cultivators in the Domain Realms vanish even more often than those in Life Flourishing. Few such disappearances escape notice, given the influence these cultivators wield. Only those who push on to the ninth realm seem to escape this fate. History records just six such cultivators.

              As to what awaits at the end of the path, beyond the ninth realm and ascension, is even more unknown. Ascending seems to take the cultivator and a number of those bound to them beyond this world in a pulse of qi that shakes the very nature of reality of itself, and none ever return from this most final of fates.`,
            },
          ],
        },
        {
          name: 'Linghe Primer',
          condition: '1',
          books: [
            {
              title: 'The Five Sects and Three Houses',
              author: 'Shi Shu',
              contents: `Throughout history, a number of different powers have ruled Linghe. Empires, sects, warlords, and coalitions. Yet, since the dissolution of the Yichan Court in the year 29 after Lin Ascension, five sects and three houses have come to dominate the land. These are the houses of Gian, Jinshu, and Lin, and the sects of the Azure Dragon, the Jade Serpent, the Heavenly Sword, the Nine Mountains, and the Reaving Blade. The alliance between these powers has kept the peace in Linghe for centuries, and their influence is felt in every corner of the continent.

              <b>The House of Gian</b>

              A powerful noble house with roots that stretch back to the progenitor of the cloud arts, Diao Gian. For millennia they have persisted as a powerful political entity, producing many of the strongest and most influential cultivators in Linghe. Trying to embody the adventuring spirit of Diao Gian, the house often sends their young scions out to study as part of the five sects, a temporary sacrifice of strength for the potential of influence over these disparate groups. The Gian have the closest ties with the Azure Dragon Sect, where members of the house often hold senior posts.

              <b>The House of Jinshu</b>

              This house ties back to another of the progenitors, Te Jinshu, the source of the weapon arts. They have long been the most martially focused of the three houses, and their members are often found leading the armies of Linghe into battle. Secular and reclusive, they rarely interact with the sects or other houses directly, preferring to operate through intermediaries that carry their demands. They place a high value on their skill at crafting weaponry, especially artefacts, and will often trade these for favours or resources.

              <b>The House of Lin</b>

              A relatively new house in the history of Linghe, the Lin rose to prominence during the rise of the celestial emperor Lu Bu Lin. Once, they were the only ones able to access the tomb of their ancestor, but have since opened its access to all. As a result, they have the most support of all the houses amongst the cultivator population, a popularity that they diligently cultivate through a variety of training programs and public appearances. They are the most politically active of the houses, often found in the courts of the various sects and occupying other positions of power.

              <b>The Azure Dragon Sect</b>

              A sect claiming the oldest lineage, joint with the Nine Mountain Sect, the Azure Dragon Sect is known for its focus on the blossom and cloud arts. Hailing from an island just off the western coast, nestled in the crystallized remains of an ancient dragon-beast, the disciples within train mostly in the deep places beneath the waves. Politically passive and reclusive, they are well liked by the other sects for their lack of interference in the affairs of the continent.

              <b>The Jade Serpent Sect</b>

              A sect that focuses on the blood and weapon arts, the Jade Serpent Sect is known for its fierce warriors and skilled craftsmen. They are based in the outskirts of the Jade Forest, where they have built a network of great towers and hidden training grounds. The Jade Serpent Sect is known for its strict hierarchy and martial discipline, with its members often serving as mercenaries or bodyguards for the other sects. Claiming a joint lineage from the progenitors of the weapon and blood arts, they often clash with the Jinshu over their own claims, insisting that the noble house is an insult to the memory of their ancestor.

              <b>The Heavenly Sword Sect</b>

              A sect that focuses on the celestial and cloud arts. They are based in the Tiangkong mountains beyond the northern wastes, where they have constructed a series of observatories and training grounds that focus on the threats that come from the heavens above. Lu Bu Lin himself was a member of this sect, their focus on the skies serving as the perfect seedbed to grow the fascination that would eventually bloom into the celestial techniques. This sect is always the first to arrive at any Falling Star site, and the first to strike at any beast that emerges from the Firmament, and the treasures they collect from these natural treasures keeps the sect powerful.

              <b>The Nine Mountain Sect</b>

              A sect that focuses on the fist and blossom arts. Nestled between nine mountains of unfathomable qi, the Nine Mountain Sect is known for producing some of the most powerful cultivators Linghe has ever known. Tracing their history back to Ying Meihua and Dong Tiang, both of which operated out of the valley between the mountains, they have been the target of much jealousy over the years. Numerous attempts have been made to destroy the sect and claim the treasures within, but all have failed, and the Nine Mountain Sect remains a powerful force in the world.

              <b>The Reaving Blade Sect</b>

              A sect that focuses on the blood arts. Based in the deserts of the south, the Reaving Blade Sect is known for its fierce warriors and ruthless tactics. Eschewing the traditional focus on hunting spirit beasts the other sects adhere to, the Reaving Blade's core goal is the destruction of all that remains of the demonic sects. As a result, they train extensively in the art of cultivator-on-cultivator combat, and are known for their brutal efficiency in battle. The unique Body Forging breakthough of this sect sacrifices their longevity in return for great power, and as a result their members are often found throwing themselves into the most dangerous of situations.

              <b>The Demonic Sects</b>

              No treatise on the sects of the realm would be complete without mentioning the demonic sects. The name covers several groups of rogue cultivators who live outside the bounds of society, striving to achieve power using the forbidden techniques that arose in the time after the Gong Ascension. Striking to capture any cultivators that they are able to, they are known to use them as materials in their own profane breakthroughs. The Reaving Blade Sect has long been at war with them, and the other sects are known to offer bounties for their capture or execution.`,
            },
            {
              title: 'The Center of the Great Continent',
              author: 'Shi Shu',
              contents: `Linghe, the great continent on which we all live. Filled with wonders and dangers, beauty and horror, it is a land of contrasts and contradictions. From the lush forests of the east to the frozen tundra of the north, from the arid deserts of the south to the azure isles of the west, Linghe is a place of infinite variety and endless possibility. Yet, the greatest of its treasures lie at its center, where the hub of civilisation rests. This primer is intended to give all who read it a glimpse into the beating heart of Linghe, and the landmarks and notable locations one might find there.

              <b>Shen Henda City</b>

              The capital of Linghe, Shen Henda City is a sprawling metropolis that serves as the political, cultural, and economic heart of the continent. The city is a bustling hub of activity, filled with markets, mansions, and mausoleums that reflect the rich history and diverse cultures of the land. The city itself is split into two, the lower city situated on the ground, and the upper city in the skies above it, suspended on great floatation arrays. The upper city is home to the most prestigious of the cultivator houses, who rule from their marble estates overlooking the smallfolk far below.

              <b>The Northern Wastes</b>

              A vast expanse of barren rock that stretches from the edge of Shen Henda to the Tiangkong mountains to the far north. Much of the region is uninhabited, save for the occasional nomadic tribe, and as a result little effort has been expended to clear the dangerous beasts from its depths. Unwary travellers face sudden storms and hidden crevasses throughout the region. Even on firm ground, a powerful beast may lurk around the next corner. There are also rumours that the demonic sects operate from the Northern Wastes, but the few expeditions to uncover this fact were unable to discover any hint of their whereabouts. It is not all bleak, however. The region is home to a number of ancient ruins, ancient barrows and treasure troves, ready to be claimed by the brave explorers willing to venture into its depths.

              <b>The Shugou Chasm</b>

              A long, jagged pit situated on the eastern edge of the Northern Wastes. Long spears of crystal jut out from the walls, providing a semblance of footing to those who would wish to descend into its depths. The deeper one goes, the heavier the body of the descender is said to feel, and after a certain point unwary cultivators will struggle to ascend once more. The qi raging through this place does so in suffocating waves, a phenomenon that also causes flying swords to drop from the air in its vicinity, and so the only way to traverse its depths is on foot. The crystals harvested from the deeper regions of the Chasm are said to be the most potent in all of Linghe, and are highly sought after by sects and houses alike.

              <b>The Nine Mountains</b>

              A circle of towering peaks that dominate the landscape to the south of Shen Henda. A powerful wellspring of qi, it has been revered by cultivators since time immemorial. Few other places in Linghe provide such easy access to qi up to the ninth realm, and so the Nine Mountain Sect that make the mountains their home have maintained their place as one of the most powerful sects in the land. Their disciples can often be seen training on the slopes or meditating in the caves that dot the mountainside, or handling the dangerous beasts that spring up amid such powerful qi before they can devastate the lands beyond.

              <b>The Jade Forest</b>

              A vast expanse of verdant green that stretches from the foothills of the Tiangkong mountains to the eastern coast. The qi within its depths has been steadily rising over the eons, and the density of the beasts within similarly so. No settlements remain in its depths, the former occupants relegated to an existence on the outskirts where they monitor the forest from great towers. The qi in its depths has also caused a strange transmutation of the ancient trees within, turning their trunks and leaves into shimmering jade. Those who venture into its heart speak of wonders and horrors beyond compare, of beasts that defy description and treasures that ignite unbearable greed in all but the most controlled of cultivators.

              <b>The Yanshi Yun Islands</b>

              A series of floating islands, suspended at the upper reaches of the Mortal Firmasphere. It is thought that an especially cataclysmic pulse of qi many eons ago transmuted the land beneath them into Paiofu Stone, and subsequently they tore themselves from the ground and rose to their current position. Originally from the far corners of the continent, they have been slowly drifting together, forming clusters that are now home to a variety of strange and wondrous creatures. It is thought that two of these clusters will collide within the millennia to come, and the resulting explosion of qi will be felt across the entire continent.
              `,
            },
          ],
        },
        {
          name: "Forgelord's Writings",
          condition: forgelordBook1Opened,
          books: [
            {
              title: tr('Life', {}, 'bookTitle'),
              condition: forgelordBook1Opened,
              author: 'Forgelord',
              contents: `Life is a curious thing. All who I have spoken to insist they know what it means, what it <i>is</i>, yet none can truly define it. Is it the ability to move, to act, to do? Some have insisted so, and yet when shown an artefact, a dancing blade or bow, an item that can do all of those things, they insist that it is not alive. Is it the ability to handle qi, to manipulate and channel it? Again, some insist that it is the case, and yet also insist that a formation that can do all that and more is a mere object, unworthy of being called living. The same arguments are presented for and against the ability to adapt, to grow, to cease, and to reproduce.

              I, like all who reach my realm, have had to face this question too. How can one make something alive, truly alive, if one cannot identify the markers that make it so? My daoist partner and visage of utmost perfection, Needle Fairy, insists it cannot be achieved through an iterative process of refinement. That it must arrive organically, randomly, without careful design or planning. I, however, am not so sure. Her creations are beautiful, but are no more considered life by her soul-world than mine are by mine. They cannot withstand the threats that expanding it requires, just as mine have similarly fallen before that most deadly of tribulations.

              Forge Spirits, as real as they may seem to any who interact with them, are not alive. They can converse, have memory, adapt and change and learn. Some even seem to have likes and dislikes, emotions and desires. Every day I am fooled into believing they are more than they truly are. And every day my heart breaks anew when they fail the tests within. What differentiates them from a person? What makes them less than a cultivator? Than a spirit beast?

              The beasts themselves fascinate me. There is something uncanny to their look, the way they move and adapt. They, I am sure, are alive. The more I study them, the more ideas I have to try when perfecting my own spirits. It is as if something within them was made to teach me, the hidden hand of something more, guiding me towards an answer that is always just out of reach. Strange as it is, I would be willing to say they were <i>designed</i>. But by whom? And for what purpose?

              The only answer I have is to keep trying. To keep refining my approach, to seek out that vital essence that I am missing. I do not think I can do that here anymore, on First Mountain. I think I will go north, and then east. Maybe in the wastes or the jade forest I will find the answers that I seek. The final piece of the puzzle to breathe true life into my dear spirits. I can already feel the tremors starting, the great forces testing the edges of my borders. I fear if I do not make progress soon, it will be too late.`,
            },
          ],
        },
        {
          name: "Dong Tiang's Writings",
          condition: tapestryTranslated,
          books: [
            {
              title: 'Stone Tapestry Translation',
              condition: tapestryTranslated,
              author: 'Dong Tiang',
              contents: `The Soul Pillar, and the Keystone. That is where all my troubles stem. I make this account in the hope that a future aspirant may discover it, and finish what I could not. The qi of this realm, of this world, it is too thin to sustain me for much longer. I must ascend, or die. At the ninth realm, the most powerful of cultivators, yet still unable to stand against the relentless force of the firmament. What a joke, this path of ascension is.

              I have learnt many things during the long years of my life, though few have brought me as much joy as the nature of qi. Techniques. Intertwined in such a fundamental way, yet apart. Blood was all the world knew, ever since the cursed demon Gong ascended. I have brought blossom, life in its purest form. Yet they are still connected. There is a resonance between the styles, and with other, more esoteric forms I do not yet understand. I have left my discoveries in the chambers connected to this one. May they be of use, if you can attune to their truths. There is something there, something I have missed. But my time is out.

              I have sealed the Keystone, that which the demons of blood have been seeking. Though I have stomped them from the eyes of the world, I know they simply lurk in the shadows, awaiting my departure from the realm. So I must protect it, for without it all will be doomed. You will not find yourself able to access its depths until you pass the seventh wall, but when you do, be warned. I have tried every possible approach to mend what was broken, and I have failed. A relentless, hopeless pursuit that has consumed my life. Do not let it take you too.

              Yet, the truth is, the pillar is fractured. What caused it to be so, I do not know. Whether it even <i>is</i> a soul pillar, I do not even know. It seems as such, to my eyes, but how could such a thing be? Again, I do not know. I feel I say such bleak words all too much, these days.

              I hestitate to say more, to leave more in this record for fear of the wrong eyes learning something they should not. I will instead leave a fragment of myself, an echo of my soul, in the blossom. Attune with it, and you will be able to touch upon that echo. Prove yourself worthy, and I will converse if I am still able. Truly, I do not know if even that endeavour will succeed.

              Good luck, future aspirant. I hope you find the answers I could not.`,
            },
          ],
        },
        {
          name: 'Practical Treatises',
          condition: '1',
          books: [
            {
              title: 'Carved Flow: A Treatise on Formation Architecture',
              author: 'Ke Wenbi',
              contents: `Two and a half centuries ago I repaired a qi-concentration array in a minor sect's cultivation hall. Three formation scholars had already looked at it, diagnosed a spiritual imbalance, and performed cleansing rituals accordingly. I found a cracked channel and a node glyph that a servant had painted over because he thought the old markings were unsightly. Two hours of work. The array had not run correctly in six years.

              I have thought about that painted-over glyph many times since. Not the glyph itself, which I no longer remember, but what it represented: a craft that most practitioners would sooner mystify than understand. Formations are not mystical. They are carved stone. Qi follows cut paths the same way water follows a ditch, flowing where the channels direct it and exiting where the channels open. At every junction where channels meet, a glyph can be carved to process the qi as it passes through: concentrate it, filter it, split the flow, convert pressure into heat, delay the release. When a formation fails, the failure is in the stone. A cracked channel leaks at the break and starves everything downstream. A worn glyph processes incorrectly and the node glows wrong. A junction receiving uneven pressure sparks. I have repaired formations across five provinces over two centuries and have not once encountered a failure that required anything other than looking carefully at the stone and fixing what was broken.

              The practical difficulty of this work is that the glyph language is not standardized and never has been. Every school that has practiced formation craft developed its own notation, modified what it inherited from its predecessors, and passed the changes inward to its own disciples without coordinating with anyone else. The Yichan Court formation masters used junction control variants that no surviving text explains. Schools active during the height of the Lin empire left behind inscriptions I spent decades learning to approximate. When a school's lineage ends, its dialect typically ends with it. I have become fluent in several of these dead dialects over the course of my career. The notation I encountered in the outer provinces belongs to none of them.

              In the forty-second year of the current imperial succession, the court assigned me to survey and catalogue the world-maintenance formations spread across the outer provinces. I expected accumulated wear and an unfamiliar notation. What I found has occupied the century and a half since. The channels are cut to tolerances I cannot replicate with modern tools. I brought the best formation smiths in Shen Henda out to examine the work. The more skilled they were, the less willing they were to say anything. The glyph language is not a distant variant of Jinshu notation or court-era inscription or any dialect I have documented. It has no relationship to anything I can identify.

              I can describe what these formations accomplish because their outputs are observable: they concentrate ambient qi, filter contamination from natural vein flows, and redistribute load across the surrounding vein networks. The repairs I have made use standard notation, because I cannot inscribe the original glyphs with any confidence. The formations accept these patches and continue running. What I am doing is replacing pages in a text I cannot read, and the text compensates for my errors in ways I cannot fully follow.

              The scale of these formations did not fully register until I had been studying them for several decades. A single junction node in the larger specimens moves more qi than the Yichan Formation manages across its full extent. A year of dedicated counting would not be enough to estimate the Yichan node total. It has run continuously for over two thousand years. The outer province formations are older by an order of magnitude I cannot confidently put a number to. The channel wear and glyph erosion point to several thousand years of continuous operation at minimum, and some formations I surveyed have wear patterns I have no reference point for at all. Nothing in recorded history had the knowledge or the coordination to build them. Whatever preceded our oldest records built these and then left nothing.

              The formation I have returned to most sits in the western reach of the survey area. Its channels are intact. It is active and cycling. Its output channels end in blank stone. I have mapped the surrounding rock to a depth of forty meters in every direction and found no terminus, no vent, no accumulation. The stone at the output faces is warm to the touch and has been warm every time I have visited it over sixty years. The formation is consuming qi at a steady, measurable rate. I cannot determine where the qi goes.

              Two colleagues have independently verified my measurements. They believe there is a buried exit I have not yet located. I do not share this interpretation. The glyph at the central node has resisted every reading I have attempted, and the most coherent explanation I have arrived at after sixty years is that the output channels do not terminate in adjacent stone at all. They exit somewhere not accessible from the stone.

              I have seen that central node glyph in one other place: the ceiling of the central chamber of the Yichan burial complex, deeply carved, at the same scale, in what I can identify as the same hand that inscribed the outer province formations.

              I am writing this in the published body of this treatise rather than in a private record, because I have concluded that a private record would not reach anyone.`,
            },
          ],
        },
      ],
    
      position: { x: 0.1950268613888595, y: 0.8652134635191231 },
},
    {
      kind: 'house',
      houseDef: {
        name: 'Golden Abode',
        description:
          'Situated on the seventh floor of the prestigious Golden Pagoda, this extensive abode is the envy of any cultivator. Flooded with the qi radiating down from the floating city above, and stocked with all manner of treasures and resources, it is the perfect place to cultivate and relax in equal measure.',
        background: houseBackground,
        screenEffect: 'dust',
        transportSeal: shenHendaTransportSeal,
        qiDensity: getRealmQi('qiCondensation', 'Middle'),
        fixedRooms: [
          {
            kind: 'buff',
            name: 'Caifeng Dressing Room',
            description:
              'This extensive dressing room is filled from top to bottom with all the latest fashions and accessories produced by the Caifeng weavers. Cultivators who spend time here will find themselves more confident and charming, and will be able to make a lasting impression on those they meet.',
            icon: Checkroom,
            buffs: [
              {
                name: 'Well Dressed',
                icon: caifengRobes.icon,
                canStack: true,
                stats: undefined,
                charisma: Math.ceil(getClothingCharisma('qiCondensation', 0.5)),
                stacks: 3,
                stacksAreDays: true,
              },
            ],
            moneyCost: getNumericReward(10, 'qiCondensation', 'Early'),
            buildMonths: 0,
            realm: 'qiCondensation',
            rarity: 'empowered',
          },
        ],
        freeRooms: `4`,
      },
      unlockCondition: '1',
      condition: shenHendaHouseBoughtMonth,
    
      position: { x: 0.3096150526345239, y: 0.390702487624701 },
},
    {
      kind: 'custom',
      condition: '1',
      name: verdigrisHouseName,
      icon: verdigrisHouseEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: "You find yourself drawn to the red-tinted lanterns and enticing signage of the city's pleasure district. The air is filled with the scent of strongly spiced incenses, the sound of laughter, music, and more spilling out from the various establishments that line the streets. Then, your feet land you before the most impressive building of all. The Verdigris House.",
        },
        {
          kind: 'location',
          location: verdigrisHouseName,
        },
        {
          kind: 'speech',
          character: madam.name,
          pose: 'smiling',
          text: `"Welcome, {master/mistress}." The madam of the house greets you as you enter through the heavy, red-lacquered doors. "The Verdigris House is at your service. What can we do for you today?"`,
        },
        {
          kind: 'label',
          label: 'opening',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What services do you offer?"`,
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"We are the foremost establishment in Shen Henda for the arts of Dual Cultivation. If you desire instruction, or a partner, we can provide."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'opening',
                },
              ],
            },
            {
              text: `"What is Dual Cultivation?"`,
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"It is the mixing of the qi of two cultivators through an act of intimacy. When done correctly, the qi built in this way rebounds and redoubles, providing great benefits to both participants. The courtesans of the Verdigris House are trained experts in those arts, working in this place on their own journey through the realms."`,
                },
                {
                  kind: 'gotoLabel',
                  label: 'opening',
                },
              ],
            },
            {
              text: `"I'm looking for a companion."`,
              children: [],
            },
            {
              text: `"Nothing for now."`,
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  pose: 'smiling',
                  text: `"Of course, {master/mistress}. Please, come back again."`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: madam.name,
          text: `"Of course, of course. We have a number of talented individuals who would be more than happy to accompany you. Please, follow me."`,
        },
        {
          kind: 'text',
          text: 'She leads you deeper into the building, until she stops before a great wall of intricately painted portraits of a number of beautiful men and women.',
        },
        {
          kind: 'speech',
          character: madam.name,
          pose: 'smiling',
          text: `"Here are our available courtesans. Please, take your time and choose the one that most appeals to you."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Choose the blonde haired woman',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'realm',
                    realm: 'coreFormation',
                  },
                  {
                    kind: 'money',
                    amount: getNumericReward(5000, 'coreFormation', 'Middle'),
                  },
                  {
                    kind: 'sexuality',
                    targetSex: 'female',
                  },
                ],
              },
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"A wise choice. Fai Xian will be a fitting partner for as august a personage as yourself. Please, pay your spirit stones at the desk then follow the guard to her room."`,
                },
                {
                  kind: 'money',
                  amount: '-' + getNumericReward(5000, 'coreFormation', 'Middle'),
                },
                {
                  kind: 'text',
                  text: 'Your lead into an opulent room, its walls festooned with intricately detailed silks and the floor strewn with soft cushions. As the door closes behind you, a soft voice precedes the arrival of a beautiful blonde haired woman, her eyes filled with promise.',
                },
                {
                  kind: 'speech',
                  character: faiXian.name,
                  pose: 'blushing',
                  text: `"Welcome, {master/mistress}. I am Fai Xian. Let me take care of you, an evening of pleasure awaits."`,
                },
                {
                  kind: 'dualCultivation',
                  character: faiXian.name,
                  traits: [lovesTender, energetic],
                  success: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: faiXian.name,
                      pose: 'flushed',
                      text: `"Oh, {master/mistress}! You are truly talented. I have not felt such a strength, sure a purity of qi, in a long time."`,
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('coreFormation', 'Early') * 0.5),
                    },
                    {
                      kind: 'speech',
                      character: faiXian.name,
                      pose: 'blushing',
                      text: `"Please, do visit me again. I'm sure we can achieve even greater heights together."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failure: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: faiXian.name,
                      pose: 'worried',
                      text: `"Are you alright, {master/mistress}? Come, let's rest a while. The arts of Dual Cultivation can be taxing, especially for those unaccustomed to them."`,
                    },
                    {
                      kind: 'text',
                      text: 'You rest in her arms, your mind and body exhausted, as you slowly drift off into slumber. All to soon, however, a sharp knock on the door signals the end of your time together.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Choose the sandy haired man',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'realm',
                    realm: 'coreFormation',
                  },
                  {
                    kind: 'money',
                    amount: getNumericReward(5000, 'coreFormation', 'Middle'),
                  },
                  {
                    kind: 'sexuality',
                    targetSex: 'male',
                  },
                ],
              },
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"A wise choice. Kon Leng will be a fitting partner for as august a personage as yourself. Please, pay your spirit stones at the desk then follow the guard to his room."`,
                },
                {
                  kind: 'money',
                  amount: '-' + getNumericReward(5000, 'coreFormation', 'Middle'),
                },
                {
                  kind: 'text',
                  text: 'Your lead into an opulent room, its walls festooned with intricately detailed silks and the floor strewn with soft cushions. As the door closes behind you, a strong voice precedes the arrival of a muscled and gleaming sandy haired man, his eyes filled with promise.',
                },
                {
                  kind: 'speech',
                  character: konLeng.name,
                  pose: 'blushing',
                  text: `"Welcome, {master/mistress}. I am Kon Leng. Let me take care of you, an evening of pleasure awaits."`,
                },
                {
                  kind: 'dualCultivation',
                  character: konLeng.name,
                  traits: [lovesRough, painTolerant],
                  success: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: konLeng.name,
                      pose: 'flushed',
                      text: `"Oh, {master/mistress}! You are truly talented. I have not felt such a strength, sure a purity of qi, in a long time."`,
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('coreFormation', 'Early') * 0.5),
                    },
                    {
                      kind: 'speech',
                      character: konLeng.name,
                      pose: 'blushing',
                      text: `"Please, do visit me again. I'm sure we can achieve even greater heights together."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failure: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: konLeng.name,
                      pose: 'worried',
                      text: `"Are you alright, {master/mistress}? Come, let's rest a while. The arts of Dual Cultivation can be taxing, especially for those unaccustomed to them."`,
                    },
                    {
                      kind: 'text',
                      text: 'You rest in his arms, your mind and body exhausted, as you slowly drift off into slumber. All to soon, however, a sharp knock on the door signals the end of your time together.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Choose the dark haired woman',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'realm',
                    realm: 'qiCondensation',
                  },
                  {
                    kind: 'money',
                    amount: getNumericReward(5000, 'qiCondensation', 'Middle'),
                  },
                  {
                    kind: 'sexuality',
                    targetSex: 'female',
                  },
                ],
              },
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"A wise choice. Mei Mei will be a fitting partner for as august a personage as yourself. Please, pay your spirit stones at the desk then follow the guard to her room."`,
                },
                {
                  kind: 'money',
                  amount: '-' + getNumericReward(5000, 'qiCondensation', 'Middle'),
                },
                {
                  kind: 'text',
                  text: 'Your lead into an opulent room, its walls festooned with intricately detailed silks and the floor strewn with soft cushions. As the door closes behind you, a soft voice precedes the arrival of a beautiful dark haired woman, her eyes filled with promise.',
                },
                {
                  kind: 'speech',
                  character: meiMei.name,
                  pose: 'blushing',
                  text: `"Welcome, {master/mistress}. I am Mei Mei. Let me take care of you, an evening of pleasure awaits."`,
                },
                {
                  kind: 'dualCultivation',
                  character: meiMei.name,
                  traits: [lovesPassionate, hairTrigger],
                  success: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: meiMei.name,
                      pose: 'flushed',
                      text: `"Oh, {master/mistress}! You are truly talented. I have not felt such a strength, sure a purity of qi, in a long time."`,
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Early') * 0.5),
                    },
                    {
                      kind: 'speech',
                      character: meiMei.name,
                      pose: 'blushing',
                      text: `"Please, do visit me again. I'm sure we can achieve even greater heights together."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failure: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: meiMei.name,
                      pose: 'worried',
                      text: `"Are you alright, {master/mistress}? Come, let's rest a while. The arts of Dual Cultivation can be taxing, especially for those unaccustomed to them."`,
                    },
                    {
                      kind: 'text',
                      text: 'You rest in her arms, your mind and body exhausted, as you slowly drift off into slumber. All to soon, however, a sharp knock on the door signals the end of your time together.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
            {
              text: 'Choose the dark haired man',
              condition: {
                kind: 'multiple',
                conditions: [
                  {
                    kind: 'realm',
                    realm: 'qiCondensation',
                  },
                  {
                    kind: 'money',
                    amount: getNumericReward(5000, 'qiCondensation', 'Middle'),
                  },
                  {
                    kind: 'sexuality',
                    targetSex: 'male',
                  },
                ],
              },
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"A wise choice. Pai Leng will be a fitting partner for as august a personage as yourself. Please, pay your spirit stones at the desk then follow the guard to his room."`,
                },
                {
                  kind: 'money',
                  amount: '-' + getNumericReward(5000, 'qiCondensation', 'Middle'),
                },
                {
                  kind: 'text',
                  text: 'Your lead into an opulent room, its walls festooned with intricately detailed silks and the floor strewn with soft cushions. As the door closes behind you, a strong voice precedes the arrival of a muscled and gleaming dark haired man, his eyes filled with promise.',
                },
                {
                  kind: 'speech',
                  character: paiLeng.name,
                  pose: 'smiling',
                  text: `"Welcome, {master/mistress}. I am Kon Leng. Let me take care of you, an evening of pleasure awaits."`,
                },
                {
                  kind: 'dualCultivation',
                  character: paiLeng.name,
                  traits: [energetic, hairTrigger],
                  success: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: paiLeng.name,
                      pose: 'smiling',
                      text: `"Oh, {master/mistress}! You are truly talented. I have not felt such a strength, sure a purity of qi, in a long time."`,
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Early') * 0.5),
                    },
                    {
                      kind: 'speech',
                      character: paiLeng.name,
                      pose: 'smiling',
                      text: `"Please, do visit me again. I'm sure we can achieve even greater heights together."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                  failure: [
                    {
                      kind: 'passTime',
                      days: '1',
                    },
                    {
                      kind: 'speech',
                      character: paiLeng.name,
                      pose: 'worried',
                      text: `"Are you alright, {master/mistress}? Come, let's rest a while. The arts of Dual Cultivation can be taxing, especially for those unaccustomed to them."`,
                    },
                    {
                      kind: 'text',
                      text: 'You rest in his arms, your mind and body exhausted, as you slowly drift off into slumber. All to soon, however, a sharp knock on the door signals the end of your time together.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
            {
              text: `"None of these appeal to me."`,
              children: [
                {
                  kind: 'speech',
                  character: madam.name,
                  text: `"I'm sorry to hear that, {master/mistress}. If you change your mind, please come back again."`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
    
      position: { x: 0.8977760797360934, y: 0.3400208793039264 },
},
    {
      kind: 'guild',
      guild: slayerGuild.name,
    
      position: { x: 0.5663642968860788, y: 0.27134242526760255 },
},
    {
      kind: 'guild',
      guild: alchemyGuild.name,
    
      position: { x: 0.5598600978808866, y: 0.46150964535481975 },
},
    {
      kind: 'altar',
      condition: shenHendaAltarUnlocked,
      buff: {
        name: 'Meditative Immortality',
        icon: iconAsset,
        canStack: true,
        stats: {
          maxhp: {
            value: 0.1,
            stat: 'maxhp',
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'heal',
            amount: {
              value: 0.1,
              stat: 'maxhp',
            },
          },
        ],
        stacks: 0,
      },
      breakthroughReward: {
        combatStats: {
          maxhp: { value: 0.1, stat: 'maxhp' },
        },
      },
    
      position: { x: 0.8793785768889313, y: 0.8883291822137763 },
},
  ],
};
