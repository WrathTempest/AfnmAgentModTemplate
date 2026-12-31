import { spinningThreadRodFormsManual } from '../../manuals/worldManuals/spinningThreadRodForms';
import { yuMaiRearguardDrillsManual } from '../../manuals/worldManuals/yuMaiRearguardDrills';
import fallingStarObservatorySceneImage from '../../../assets/locations/isometric/fallingStarObservatory.jpg';
import { GameLocation } from '../../../types/location';
import { fallingStarObservatoryName, starObserversName } from '../locationNames';

import icon from '../../../assets/locations/icon/fallingStarObservatory.png';
import bg from '../../../assets/locations/bg/fallingStarObservatory.png';
import { fruitsI, fruitsIII, fruitsIV, fruitsV } from '../../items/fruit/fruits';
import { smallBone, hardBone, marbledBone } from '../../items/material/bone';
import { smallClaw, hardClaw, marbledClaw } from '../../items/material/claw';
import { thinFur, thickFur, marbledFur } from '../../items/material/fur';
import { thinHide, thickHide, marbledHide } from '../../items/material/hide';
import { regenPillRecipeII } from '../../items/recipes/pill/regenPillRecipe';
import { shardsII, shardsIII, shardsIV, shardsV } from '../../items/technique/shard';
import { smallScale, hardScale, marbledScale } from '../../items/material/scale';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { fallingStarObservatoryRequests } from '../../quests/meridianOpeningLocations/fallingStarObservatoryRequests';
import { Rarity } from '../../../types/rarity';
import { celestialTalonRecipe } from '../../items/recipes/artefact/celestialTalonRecipe';
import { twilightTalismanII } from '../../items/talisman/twilightTalisman';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { controlPillMap } from '../../items/pills/craftingPills/controlPill';
import { intensityPillMap } from '../../items/pills/craftingPills/intensityPill';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { cyclingDensityFormationMap } from '../../items/formation/qiDensity/cyclingDensityFormation';
import { charismaRoomMap } from '../../house/charismaRoom';
import { speedRoomMap } from '../../house/speedRoom';
import { defenseRoomMap } from '../../house/defenseRoom';
import {
  toxicConcoctionIIIRecipe,
  toxicConcoctionIIRecipe,
  toxicConcoctionIVRecipe,
  toxicConcoctionVRecipe,
} from '../../items/recipes/concoction/toxicConcoctionRecipe';
import {
  spiritRendConcoctionIIIRecipe,
  spiritRendConcoctionIIRecipe,
  spiritRendConcoctionIVRecipe,
  spiritRendConcoctionVRecipe,
} from '../../items/recipes/concoction/spiritRendConcoctionRecipe';
import {
  bloodletConcoctionIIIRecipe,
  bloodletConcoctionIIRecipe,
  bloodletConcoctionIVRecipe,
  bloodletConcoctionVRecipe,
} from '../../items/recipes/concoction/bloodletConcoctionRecipe';
import { itemMap } from '../../items/items';
import { focusedWill } from '../../techniques/none/formations/MO/focusedWill';
import { invokeOrder } from '../../techniques/none/formations/MO/invokeOrder';
import { inscriptionEcho } from '../../techniques/none/formations/CF/inscriptionEcho';
import { riskyGambitReagentIIRecipe } from '../../items/recipes/reagents/riskyGambitReagentRecipe';
import { focusedCritReagentIIRecipe } from '../../items/recipes/reagents/focusedCritReagentRecipe';
import {
  harmoniousEmpowerment,
  harmoniousPrecision,
  harmoniousExpansion,
  harmoniousResilience,
  harmoniousSacrifice,
} from '../../crafting/conditionBuffActions';
import { observersRecipeHall } from './observersRecipeHall';
import { archiveAccess } from '../../flags/guildFlags';
import { cruiserShot } from '../../items/mount/cruiserShot';
import {
  armamentEnhancementPillIIIRecipe,
  armamentEnhancementPillIIRecipe,
  armamentEnhancementPillIVRecipe,
  armamentEnhancementPillVRecipe,
  armamentEnhancementPillVIRecipe,
} from '../../items/recipes/pill/armamentEnhancementPillRecipe';
import { astronomerJiaAltarUnlocked } from '../../flags/unlockFlags';
import iconAsset from '../../../assets/locations/icon/MeditativeVolley.png';

export const fallingStarObservatory: GameLocation = {
  locationArt: fallingStarObservatorySceneImage,
  name: fallingStarObservatoryName,
  battleArena: 'observatoryFloor',
  description:
    'An observatory built at one of the highest points of the region. The astronomers within carefully study the sky, noting the locations of falling stars so the horrors within can be handled before they can devastate the land.',
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Observatory',
  ambience: 'Space',
  size: 'small',
  unlocks: [],
  position: { x: 3024, y: -1011 },
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.358706344215454, y: 0.5876924963822826 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.40916171365893794, y: 0.43813302318331493 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          { name: smallScale.name, stacks: 25 },
          { name: thinFur.name, stacks: 25 },
          { name: thinHide.name, stacks: 25 },
          { name: smallBone.name, stacks: 25 },
          { name: smallClaw.name, stacks: 25 },
          { name: healingPillMap.meridianOpening.name, stacks: 5 },
          { name: regenPillRecipeII.name, stacks: 1 },
          ...fruitsI.map((e) => ({ name: e.name, stacks: 10 })),
          ...shardsII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: controlPillMap.meridianOpening.name, stacks: 5 },
          { name: intensityPillMap.meridianOpening.name, stacks: 5 },
          { name: cyclingDensityFormationMap.meridianOpening.name, stacks: 1 },
          { name: speedRoomMap.meridianOpening.name, stacks: 1 },
          { name: charismaRoomMap.meridianOpening.name, stacks: 1 },
          { name: defenseRoomMap.meridianOpening.name, stacks: 1 },
          { ...itemMap[invokeOrder.name], stacks: 1 },
          { ...riskyGambitReagentIIRecipe, stacks: 1 },
          { ...focusedCritReagentIIRecipe, stacks: 1 },
          { name: harmoniousEmpowerment.name, stacks: 1 },
          { name: harmoniousPrecision.name, stacks: 1 },
          { name: armamentEnhancementPillIIRecipe.name, stacks: 1 },
        ],
        qiCondensation: [
          { name: hardScale.name, stacks: 5 },
          { name: thickFur.name, stacks: 5 },
          { name: thickHide.name, stacks: 5 },
          { name: hardBone.name, stacks: 5 },
          { name: hardClaw.name, stacks: 5 },
          { name: healingPillMap.qiCondensation.name, stacks: 5 },
          { name: regenPillMap.qiCondensation.name, stacks: 5 },
          ...fruitsIII.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: controlPillMap.qiCondensation.name, stacks: 5 },
          { name: intensityPillMap.qiCondensation.name, stacks: 5 },
          { name: cyclingDensityFormationMap.qiCondensation.name, stacks: 1 },
          { name: speedRoomMap.qiCondensation.name, stacks: 1 },
          { name: charismaRoomMap.qiCondensation.name, stacks: 1 },
          { name: defenseRoomMap.qiCondensation.name, stacks: 1 },
          { name: harmoniousExpansion.name, stacks: 1 },
          { name: armamentEnhancementPillIIIRecipe.name, stacks: 1 },
        ],
        coreFormation: [
          { name: hardScale.name, stacks: 5 },
          { name: thickFur.name, stacks: 5 },
          { name: thickHide.name, stacks: 5 },
          { name: hardBone.name, stacks: 5 },
          { name: hardClaw.name, stacks: 5 },
          { name: healingPillMap.coreFormation.name, stacks: 5 },
          { name: regenPillMap.coreFormation.name, stacks: 5 },
          ...fruitsIV.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIV.map((e) => ({ name: e.name, stacks: 5 })),
          { name: controlPillMap.coreFormation.name, stacks: 5 },
          { name: intensityPillMap.coreFormation.name, stacks: 5 },
          { name: cyclingDensityFormationMap.coreFormation.name, stacks: 1 },
          { name: speedRoomMap.coreFormation.name, stacks: 1 },
          { name: charismaRoomMap.coreFormation.name, stacks: 1 },
          { name: defenseRoomMap.coreFormation.name, stacks: 1 },
          { name: harmoniousResilience.name, stacks: 1 },
          { name: armamentEnhancementPillIVRecipe.name, stacks: 1 },
        ],
        pillarCreation: [
          { name: marbledScale.name, stacks: 5 },
          { name: marbledFur.name, stacks: 5 },
          { name: marbledHide.name, stacks: 5 },
          { name: marbledBone.name, stacks: 5 },
          { name: marbledClaw.name, stacks: 5 },
          { name: healingPillMap.pillarCreation.name, stacks: 5 },
          { name: regenPillMap.pillarCreation.name, stacks: 5 },
          ...fruitsV.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsV.map((e) => ({ name: e.name, stacks: 5 })),
          { name: controlPillMap.pillarCreation.name, stacks: 5 },
          { name: intensityPillMap.pillarCreation.name, stacks: 5 },
          { name: cyclingDensityFormationMap.pillarCreation.name, stacks: 1 },
          { name: speedRoomMap.pillarCreation.name, stacks: 1 },
          { name: charismaRoomMap.pillarCreation.name, stacks: 1 },
          { name: defenseRoomMap.pillarCreation.name, stacks: 1 },
          { name: harmoniousSacrifice.name, stacks: 1 },
          { name: cruiserShot.name, stacks: 10000 },
          { name: armamentEnhancementPillVRecipe.name, stacks: 1 },
        ],
        lifeFlourishing: [{ name: armamentEnhancementPillVIRecipe.name, stacks: 1 }],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          { name: spinningThreadRodFormsManual.name, stacks: 1, reputation: 'friendly' },
          { name: yuMaiRearguardDrillsManual.name, stacks: 1, reputation: 'respected' },
          {
            name: twilightTalismanII.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 2,
          },
          {
            name: spiritCoreMap.meridianOpening.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 15,
          },
          {
            ...itemMap[focusedWill.name],
            stacks: 1,
            reputation: 'respected',
            valueModifier: 8,
          },
          {
            name: celestialTalonRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 1,
          },
          {
            name: toxicConcoctionIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritRendConcoctionIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: bloodletConcoctionIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
        ],
        qiCondensation: [
          {
            name: toxicConcoctionIIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritRendConcoctionIIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: bloodletConcoctionIIIRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritCoreMap.qiCondensation.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 15,
          },
        ],
        coreFormation: [
          {
            name: toxicConcoctionIVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritRendConcoctionIVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: bloodletConcoctionIVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritCoreMap.coreFormation.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 15,
          },
          {
            ...itemMap[inscriptionEcho.name],
            stacks: 1,
            reputation: 'exalted',
            valueModifier: 15,
          },
        ],
        pillarCreation: [
          {
            name: toxicConcoctionVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritRendConcoctionVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: bloodletConcoctionVRecipe.name,
            stacks: 1,
            reputation: 'honoured',
            valueModifier: 2,
          },
          {
            name: spiritCoreMap.pillarCreation.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 15,
          },
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.5,
      refreshMonths: 1,
    
      position: { x: 0.7776469624571146, y: 0.3879679361231838 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          ...fallingStarObservatoryRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.5530838722811061, y: 0.7435679881542061 },
},
    {
      kind: 'guild',
      guild: starObserversName,
    
      position: { x: 0.5358647655838652, y: 0.4029786164466871 },
},
    { ...observersRecipeHall, position: { x: 0.46365910801496313, y: 0.8418542731027472 } },
    {
      kind: 'library',
      title: 'Fallen Star Archives',
      condition: `${archiveAccess} == 1`,
      categories: [
        {
          name: 'History of the Fallen Stars',
          condition: `1`,
          books: [
            {
              title: `Fallen Star Frequency`,
              author: `Mo Qingxian`,
              contents: `Year 725 of the Meihua Calendar.
              I've taken it upon myself to continue the tradition of my seniors before me, and continue their work in keeping records of the fallen stars. Their work was a truly mind numbing experience to read through. Each generation of record keepers regarded the task more as a punishment, and I can see why now. I originally view this as an opportunity to potentially learn more of our circumstances. So, upon personal request, I replaced this generation's 'sacrifice'. Reason being, upon waking one night I had formed a frightful hypothesis. For some reason, I felt the matter of the stars to be more than just fountains of resources we desperately needed, ones our world was severely lacking. And now, after review of the years of records kept, I have done nothing but increase those woes.
              
              From inception until my assuming of this role, fallen stars seem to have started impacting ever slightly more frequently. Were this trend to continue, I worry that the world's collective power would not be enough to combat them. Since Progenitor Ying Meihua ascended, the total confirmed fallen stars is numbered at 5,457. If you narrow the scope to just the last 80 years, you will find that over 800 confirmed impacts occurred. Looking on a year by year basis, this amounts to an average of around just 10 per year, which doesn't seem alarming, but that amounts to almost fifteen percent of all recorded impacts! I will continue my research until I can no longer, while adding my own insights and thoughts for future researchers.
              
              Year 800 of the Meihua calendar. Given my previous entry, and the nature of it's hypothesis, I have continued my analysis of impacts over the last 75 years. In an effort to ensure the statistics are entirely accurate, my values will be more precise. My struggles with confirmation of my prior theory stemmed largely from averaged numberings, and lazy, uninspired writings from my predecessors. My findings for this time period are as follows;
              
              Total Fallen Star Impacts: 827
              Impacts from Years 725 - 750: 261
              Impacts from Years 751 - 775: 273
              Impacts from Years 776 - 800: 294
              
              My current findings continue to support my theory, and I will thus present these findings to the council as soon as possible. Whilst not damning yet, there is still the possibility of margin of error skewing this particular time frame. However, it is convincing enough to continue paying attention to these figures. Hopefully, my warning will allow for countermeasures to be devised and implemented. Only the heavens know if many villages will exist a millenia from now if this continues. With luck, my next entry will bring news of favorably outlook on my research, and if that bears no fruit, another century of data will be presented. Perhaps both.
              
              Year 900 of the Meihua calendar. The oldest of the council seemed to disdain the overly worried nature I carried, saying I was not being true to the 'courage of beasts' of the 'serenity of the blossoms' during my presentation. Perhaps I shouldn't be writing these complaints at all, given who may end up reading this. My proposal was heard, and promptly dismissed. I received no explanation, and was barred from disseminating this data to any of my fellow researchers. The only saving grace is they allowed my continued research in isolation. I can feel my lifespan is waning, so this will be my final log of this ongoing experiment. Here are the statistics for the prior century;
              
              Total Fallen Star Impacts: 1236
              Impacts from Years 801 - 825: 296
              Impacts from Years 826 - 850: 303
              Impacts from Years 851 - 875: 311
              Impacts from Years 876 - 900: 326
              
              It is beyond me why our elders seemingly ignore this problem. Just as my prior research shows, the trend has continued. For it to be margin of error over the span of nearly 200 years, only a fool would believe that. The frequency has increased, and further analysis of my entire life's work shows that the rate of increase is also starting to trend upwards. With my final years I will continue beseeching the council, but I fear they've got designs I cannot begin to understand. If that is good or bad for the world, only my descendents will get to see.`,
            },
            {
              title: `Means of Ascension`,
              author: `Fei Ling`,
              contents: `Year 21 of the Gian Calendar.
              Upon request from a good friend, I compiled this data for personal use. Upon recognizing the value it holds, I presented it to my seniors within the guild, who took great interest in particular to those on record to be found amongst fallen stars. They offered to buy my work, if I were to focus the journal more on their area of expertise instead.
              
              The first section will focus on the shards that are the building blocks for creating a incomparably firm pillar. In essence, qither manipulation is key in ensuring your pillar is fully doused in energies, constantly refining and improving the remaining segments of your creation.
              
              Dizeng Shard: An exceedingly rare find, and equally sought after shard to boot. Finding first hand experience on this shard is near impossible, as anything emulating it's effects will cause a target to be drawn on the owner. My compiling of records points toward it being capable of empowering even the weakest qither to a usable level. Where it draws the power to increase the input, is unknown.
              
              Gaozeng Shard: An equally rare shard, but with a sharp decline in demand. This shard has similar effects to the Dizeng, but even mysteries from the heavens cannot magic nothing into something. Many cultivators know that qither is king, but gaining enough of it is already a nigh impossible task as is. Records show this shard must take a very large influx of qither, which when finally satisfied, this shard will output as much qither as your body can take. Once again, while tempting, there is hardly a person alive who can amass the qither necessary to receive an output from this shard.
              
              Tigao Shard: One of the rarest shards found in stars, this shard is every cultivators dream. Regardless of what qither is directed into this shard, it increases the amount output. It's simple use, and lack of known drawbacks make this shard one of the greatest finds a star raider can obtain.
              
              Diandeng Shard: As we step away from the most sensational shards, we begin to enter the remaining shards found at a <i>vastly</i> higher rate. The Diandeng Shard is more limiting in its nature, but is still a highly sought after shard with the potential to improve a weak user's qither into a robust river of qither.
              
              Wendji Shard: The final of the currently confirmed shards is the Wendji Shard. A shard perceived to be more versatile than the Diandeng, this shard accepts a rather weak qither stream, splitting it and marginally empowering the output. Additionally, this shard has a secondary benefit. Users of this shard report upon satisfying it's input, the shard embeds itself into the forming pillar, creating a far sturdier result than with other shards used.
              
              This final section will dip into the lesser known shards, and their mysterious effects. Before diving deeply into the mythic and unconfirmed shards, we shall start with shards that have had their effects confirmed first.
              
              Body Enhancement Shard: Aptly named by one of the forefronts of body cultivation at the time, that legendary existance was capable of claiming this shard and proclaiming his ownership of it with no fear due to his strength. When asked what effect the shard had on his pillar, he gave a characteristically blunt answer. He had felt a rush of energy in his body instead. Accounts since have detailed that by certain means you can direct those energies to specific parts of your body. Sadly, these energies only seem to work with a singular focus, not overall.
              
              Qither Siphon Shard: This particular shard has reported to assist users in their manipulation of qither. The use of qi is what many cultivators utilize qi due to the abundance around them, but also because the unimaginable cost to condense qi into qither. This particular shard assists with maintaining your control over qither, preventing as much loss in the cause of utilization. While not directly improving your pillar or your combat power, this shard helps prevent months of focused cultivation to recover to your peak.
              
              Grand Core Shard: The grandiose name is not just for show. This shard is the crown jewel of pillar shards found amongst the fallen stars. Despite its somewhat hungry need for qither to empower, this shard grants a qualitative increase to every aspect of the one who activates it. Its one drawback is that its imposing presence causes instability in its surroundings, which must be promptly balanced.
              
              Origin Attunement Shard: Something of a taboo shard to proclaim ownership of, as this shard seems to reject the common energies we use. The sole purpose of this shard and its activation is to bless, or perhaps curse, the user with rejection of one of the core energies used widely. A famous utilization is frequently regaled of a Jade Serpent Sect cultivator, fed up with the horrific acts of demonic cultivators forsook half his sect's teachings of blood to gain an overwhelming advantage over those demons in combat. This attack caused the world's demonic to go deep into hiding for one of the longest recorded spans to date.
              
              These last few shards are so rarely found, or perhaps so rarely revealed, that not much information is available on them, but I will do my best to compile all rumors into a likely effect.
              
              Sublime Eye Shard: The only known official public record of this shard was revealed by the Celadon Flames. One of their core members had previously been brought this shard as thanks for the completion of key cultivation resources requested by quite the influential family at the time. This same member passed on the effects shortly before his passing, and is how the world even knows of its existence. He claims that the shard was the key reason he walked so far down the path of alchemy. It sharpened his focus whenever he crafted, and he even proclaimed that without it, his control would have been far more lacking.
              
              Avatar of Zhandou Shard: This shard bears the name of the legendary Zhandou. All we have on its effects are rumours and hearsay. Some accounts claim that use of this shard results in an infallible body, while others claim that any wound, large or small will heal in moments. Some even proclaim that the energies of this world directly support and uplift the techniques executed by those who use it. Due to the mystery surrounding this shard, I can provide no hard evidence for any which one of these effects, but typically, all rumors have a a fragment of the truth...`,
            },
            {
              title: `Fallen Star Impact Sites`,
              author: `Shen Yulian`,
              contents: `Year 131 of the Gian Calendar:
              I have had the unfortunate pleasure of being assigned to this year's post. I get to do the thrilling task of detailing where and when stars impact our continent. A whole year of being constantly pulled from my cultivation to write, "Another valley deep in spirit beast territory has been impacted by a fallen star." I see not the purpose of this task. While I have the deepest respect for the mind boggling backlog of records the star observers have maintained, I cannot find a use for these statistics.
              
              First Month of the 131st Year of the Gian Calendar:
              Two impacts were reported during this month. During the first week, the first star fell and impacted an area near the Feiteng Lake. No known casualties, and star raiders were, as usual, successful in eradicating the firmament beasts brought with it. During the third to last day of the month, the second star impacted deep within the Jade Forest. No casualties were reported, however, the impacted created a vast crack in the landscape, which revealed a new location to mine jade geodes from. The gamblers in the capital will be quite lively for some time.
              
              Second Month of the 131st Year of the Gian Calendar:
              Only a single impact was reported during this month. On the twentieth day of the month, the star impacted the Northern Wastelands and was promptly dealt with in tandem by the Heavenly Sword Sect and Star Raiders who were in the area.
              
              Third Month of the 131st Year of the Gian Calendar:
              Three impacts were reported during this month. The three impacts happened in a very short span of time, the first starting on the 12th day of this month, the second the 14th, and the third on the 19th. Two of the stars impacted deep within the Heian forest, in unknown locations within beast controlled territories. Their status is unknown, but with beasts still continuing to live in the forest, it is presumed they have been dealt with. The final star landed near the Valley of Hungry Souls, where sinners are cast from the capital city. Given the intent behind punishing sinners to the pit, the star was quickly dealt with to ensure their life sentences were not cut short.
              
              Fourth Month of the 131st Year of the Gian Calendar:
              No known impacts were reported during this month.
              
              Fifth Month of the 131st Year of the Gian Calendar:
              A single impact was reported during this month. On the 13th day of the month, a star impacted the rear of the Star Draped Peak. Older members of the council ordered a squad to eliminate the firmament beasts as a top priority emergency request. It is unclear why they focused so earnestly on this star above others.
              
              Sixth Month of the 131st Year of the Gian Calendar:
              Another single impact was reported during this month. On the 21st day of the month a tragedy befell Mugu Village. The fallen star impacted the village almost directly, with the waves caused by the impact leveling half the town, even before the beasts spilled forth. By the time the Star Raiders made it to suppress it, the entire town was up in flames, or burned to ash. It is unknown if there were any survivors at all.
              
              Seventh Month of the 131st Year of the Gian Calendar:
              Two impacts were reported during this month. The first was on the 4th day of the month, landing within the ocean causing no immediate harm. It is unknown how well firmament beasts fare in water, but none have yet to emerge on shore from past oceanic impacts. The second impact occurred on the 11th day of the month, landing quite close to the Meihua ruins and our present-day Nine Mountain Sect. No casualties, and prompt elimination were all that awaited those beasts.
              
              Eight Month of the 131st Year of the Gian Calendar:
              Two impacts were once again reported during this month. Interestingly, both stars impacted quite close together, landing past the Northern Wastes. While we have no jurisdiction there, we do exchange information in good faith. As such it is known that one village was wiped out, and the other resulted in 86 casualties from a traveling caravan in the midst of a large order shipment.
              
              Ninth Month of the 131st Year of the Gian Calendar:
              A single impact was reported during this month. On the 8th day of this month another village was impacted. Despite losing a quarter of the buildings upon impact, due to great fortune, two Star Raiders were present within Huimu village, allowing many of the inhabitants to be given time to safely flee. A total of 43 casualties were recorded.
              
              Tenth Month of the 131st Year of the Gian Calendar:
              No impacts were reported during this month.
              
              Eleventh Month of the 131st Year of the Gian Calendar:
              A single impact was reported during this month. On the 15th day of this month a fallen star impacted just north of the crossroads between the Nine Mountain Sect and some of its attached territories. Only 3 casualties were reported, truly unlucky folk to be in the wrong place at the wrong time.
              
              Twelfth Month of the 131st Year of the Gian Calendar:
              A single impact was reported for the final month of this year. On the very first day of the month a star impacted deep within the Jade Forest, in areas some terrifying overlord spirit beasts oversee. Better them than us I say.`,
            },
          ],
        },
        {
          name: 'Beasts of the Stars',
          condition: `1`,
          books: [
            {
              title: `Celestial Beasts and Their Powers`,
              author: `Fei Ling`,
              contents: `Year 266 of the Gian Calendar.
              I have been tasked with updating the records on firmament beasts. Logging their tendencies, their forms, and their typical attacks. Hopefully this will become a method for informing and preventing losses amongst the guild members.

              Firmament beasts control what many scholars consider a higher level of qi. As cultivators progress, they gain the ability to compress their qi into 'qi droplets'. These droplets are made by utilizing a vast amount of qi, which grants the techniques using them their vast power. Even so, those condensed droplets are still a far cry from that which firmament beasts control effortlessly. Each beast utilizes qi in their own way, and the next section will cover individual firmament beasts.
              
              Starting off against the lowest level threat, the 'Stellar Fragment' as they've been dubbed. Their simple nature and actions have netted them the most basic moniker, and their attacks are just as simple. They strike wildly. Watch for one particularly fierce blow. It erodes barriers far more effectively than their standard strikes. The biggest threat lies in their ability to passively gather worldy qi into themselves. Combatants report sensing energy flowing into Stellar Fragments even as the beasts strike, as though they draw it in by instinct. Furthermore, as they absorb that energy, they become increasingly more powerful. The final attack, but thankfully easiest to avoid, is when the beast's qi reaches full saturation. Perhaps its a self preservation method, any more qi and they would end themselves, but the resulting burst of qi should be avoided or at the very least prepared for.
              
              Next on the list is the beast referred to as 'Void Siphon'. A marked increase of danger as compared to the Stellar Fragment, this firmament beast has a much more obvious control over qi and its terrifying prowess. This beast feeds and empowers itself off of barriers. As the fight continues be wary of it restoring itself with your barrier, as well as it gaining additional strength from the energies it absorbs from you.
              
              One of the beasts to be extra wary of is the one referred to as the 'Celestial Discordance'. Its arsenal relies heavily on its gradual wearing down of its opponents. As the fight continues you'll find that the burden weighing on you grows heavier, while it grows freer with an ever expanding power pool.
              
              Considered one of the most fearsome of the firmament beasts, the 'Gravitational Anomaly' boasts control over the ethereal force its name is derived. A fight against this beast is one that must be ended quickly, as its continued application of force onto its opponent eventually flattens them. When the pressure lifts, beware. The beast can draw that weight back into itself to strengthen its next blows.
              
              A rather unique creature on this list is the 'Prismatic Comet'. It seems to embody the characteristics of standard common gemstones, and research is ongoing over the extent of its abilities, and just how many gems it can shift into. As of current it is known to change into three gemstone forms, one ruby-like, one sapphire-like, and one emerald-like. While within the ruby form it will be primed for battle. Attacks rendered will hit harder and will need careful planning to avoid. While within the sapphire form it is preparing for defensive strategies. It is not rendered incapable of attacks, which some people have mistakenly assumed, so while it shields itself do not assume that it is a pushover. The final of the known forms is its emerald form. While within this form it is a far more insidious beast. Silently sending out poison like effects, while rapidly absorbing energies to mend damage inflicted to itself.
              
              The final of the commonly encountered firmament beasts is the one called the 'Star Eater'. The hunger of this beast is unmatched by any of the other known beasts on this list. Even during combat it is constantly consuming stellar energies. In the event that it cannot continue satiating its endless hunger, it briefly pulls from stores of energy, before entering a boundless rage when that empties. The only replacement to its standard meal is the energies contained within a cultivator's soul. Attempting to defeat this beast eventually corners it, drawing out this desperate move. If the fight doesn't end quickly, one may find a large portion of their soul needing major repair after the fact.`,
            },
            {
              title: `The Terrors of the Stars`,
              author: `Xiao Yuanshu`,
              contents: `Year 413 of the Meihua Calendar.
              Today marks the anniversary of a truly cataclysmic day. Nearly since inception, the Star Observers have diligently recorded fallen stars. Frequency, relative size, location, threat levels, material spread, and damage estimates. As for that day, we recorded the most devastating fallen star yet. The relative size of this star was nearly two and a half times larger than any other meteor we have witnessed to date, and upon that body was an army of beasts that seemed to never end.
              
              Upon impact far west of the empire, the standard suppression efforts were completely eliminated. Only one survivor escaped to spread warning of the vast difference experienced in this star. Unfortunately, despite his first hand experience, he didn't even encounter the truly ferocious beast hidden behind the waves of enemies. Upon hearing of the level of disaster, orders were given and long hidden powers rose from around the continent. Powerful Life Flourishing elders and leaders of various clans and sects were dispatched to suppress and assess why this one was different. With no perceived danger posed to ones of their calibre, the army of firmament beasts was quickly wiped away with little effort. However, the amassed blood and corpses seemed to provoke the root cause.
              
              These dispatched cultivators approached the star with orders to tie all loose ends while investigating. However, this is the last time anyone saw these men and women. Only one of the elders in the group managed to send a distress message out during the chaos that erupted, and only had time to say quote "Far, far beyond us! Wake Progenitor Lianxiao-". The sudden ending of his message brought worries of the worst, but many were shocked at his words. The White Flame sect this elder was from was a major power in their region, and he was presumably the most powerful of the members. At least, that was the case after the death of Progenitor Wu Lianxiao, a peak Life Flourishing expert who rose to fame and founded the White Flame sect after a discovery of a sentient flame that burned bright white. For him to still be alive shocked many, but for him to be called for aid against a being who was 'far, far beyond' these peak Life Flourishing elders? It seemed they hid themselves deeply.
              
              Word traveled to the White Flame sect, and true to his message, their progenitor still lived. A near fossil of a man, he traveled out on a hunt for vengeance and answers for his missing elder. A battle that shook the entire western region of the empire erupted, and many villages collapsed simply from shockwaves countless miles away. After a few hours the shockwaves ceased, and the empire stood nervous, hoping for a good result. Shortly after, a man returned and collapsed at the foot of the empire's grandest hall. Wu Lianxiao, bloodied and torn nearly to pieces, was holding a scroll as he breathed his last.
              
              The contents of the scroll were heavy indeed. His hastily scrawled writing informed the true cause of the disaster that day. He wrote of the scenes of disaster he found on his trip over, the miles of corpses and devastation. He wrote of the bodies of the second team, whose identities could not be determined any longer. And finally he wrote of the battle felt all the way here. There was a beast beyond Life Flourishing that had arrived on the fallen star. His battle was a pyrrhic victory at beast. Despite his best efforts, he only managed to slay the beast after suffering a fatal wound. Upon recognizing his oncoming demise, he sacrificed the majority of his remaining life force for a return blow, ending the danger at the cost of most of his life.
              
              That day was a chilling wake up call for the Linghe as a whole. The previous limit was handily suppressed by Life Flourishing members of society, on the rare instances they occurred. With this precedent, many worries began to form about the safety of the world and when it will happen again. Four cities, eleven towns, dozens of villages, and countless lives were paid for this lesson. Many brave cultivators, some family members, some wise and caring elders, lost their lives. The complacency that had formed was shattered along with much of the hope for a brighter future.`,
            },
            {
              title: `What is their Guiding Purpose?`,
              author: `Qui Shu`,
              contents: `Year 83 of the Jinshu Calendar.
              Much has been researched over the decades and millenia of the beasts that fall from the heavens, except for their habits. The world has recorded their appearance and their power. Growing ever fearful of their abilities and control of qi, strategems have been devised against them. Yet, true attempts at understanding them are strikingly nonexistant! I aim to change that, to record what kind of being they truly are, what brooks such an impossible divide between us and them.
              
              My first attempt at this was met with mockery, yet not by my own failure! I attempted to bargain with a star raider I had the chance to meet while on a journey. Upon explaining my interest in capturing and experimenting on one such beast, he first took my request to be a joke. As I reassured him of my intent, he started with incredulity, and then slowly became more and more disdainful towards me. Our negotiations broke down once he called me a 'mindless fool, almost as brain damaged as a beast.' Needless to say, I have begun the search for a more learned star raider.
              
              <hr style="height:1px;border:none;color:#333;background-color:#333;">
              I have finally succeeded in convincing a star raider to assist me in my cause. Disregarding the countless attempts made to convince others, my current help is a much more forward thinking mind, and I hope her and I can succeed in learning more of these beasts. She has made mention that of the beasts that appear with the stars, there is one such creature that is notably weaker than the rest. She believes that if she gathers a large enough force and forgoes her portion of that particular star, there is a high chance one can be restrained and captured. Here's hoping their operation returns in success.
              
              My assistant has returned and true to her word with a captured beast in her control! A vicious fellow indeed, even tightly bound and contained, it thrashes and attacks anything it lays its eyes on. I must quickly create some way to contain this beast with the support of qi, it seems my assistant is constantly exerting herself to maintain the bindings. I know not of a material now that can withstand the power this beast holds, but I shall make attempts at requesting a forging expert who may be able to help.
              
              Disaster has struck! My very first live specimen is now dead. Whilst away negotiating the price of a spatial container that can block the power of a Pillar Creation expert, the beast had been slowly accumulating extremely fiercesome qi. My 'research partner', as I've begun to call her, claims that due to the focus she was in, she failed to sense the slow and gradual accumulation of this energy. Shortly after I left, it released an attack that broke it free of its bindings, forcing her to end its life. Ah, how tragic. With a long life ahead of it, mysteries to reveal to us, it was taken just as I was right there to learn of them. Perhaps I should have vetted my helper a bit more...
              
              <hr style="height:1px;border:none;color:#333;background-color:#333;">
              It seems the research I'm conducting is not so important to my partner after all. When I once more brought up needing a speciman replacement, she mentioned she was in need of the resources for her own cultivation. If she hadn't killed the one she already got, perhaps it wouldn't be such a problem then, would it? Leveraging that, I have gotten her to agree to bring me another. This time, I have the containment method prepared in advance, with no room for errors.
              
              I received my new test subject in elation, only to be told never to contact my partner again. She said with this all our debts were settled. I still am of the mind that she was the one to ruin things in the first place, so I don't quite understand what her problem is! Regardless, I shall ignore this minor loss, and instead spend time examining the life of what will soon be my greatest contribution to man. I have prepared countless diet options, and the forge master I worked with did an absolutely stunning job creating an environment that is very realistic. The spatial node within has the sun and moon, sea and land. Despite being a relatively small space, it contains many aspects that should give me plenty of time for analysis.
              
              <hr style="height:1px;border:none;color:#333;background-color:#333;">
              I have spent months now evaluating the creature in captivity. It has showcased nothing but the most... thoughtless behavior. It rushes around non stop, twenty four hours a day. Upon colliding with the boundary of the spatial node, the designs gently flex, pushing it in a new direction. And yet, despite countless instances of this occurence, it continues its mindless flight as if it were never impeded. On top of this, it has not touched any of the dietary options I prepared. I believe it sustains itself entirely on absorbing the energy of the world, but to test this further, I must get back in touch with the forge master I mentioned last. Once he creates an isolating effect for me, I will know more.
              
              <hr style="height:1px;border:none;color:#333;background-color:#333;">
              A new problem has arisen. As soon as I enable the isolation of qi to the inner space, the beast almost immediately becomes comatose. As if cutting oil to a lamp, its energy and activity is snuffed out. I have even taken note of its body seemingly starting to collapse immediately, though exceedingly slowly. For the meantime, I've decided that perhaps in this calmer state I can to speak to it, and have it slowly recognize my will then leave and reinvigorate it. Perhaps in this manner I can begin to communicate with it.
              
              <hr style="height:1px;border:none;color:#333;background-color:#333;">
              I have noticed signs that it hears me whilst comatose! I believe these to be very positive signs that it understands me! With time I'm certain communication can be brokered, albeit very barbaric and broken. I will continue my current efforts, and soon I am certain that we will be capable of stopping the violence from the stars with rhetoric and reason!
              
              I am confident as of this moment. All my efforts have come to this pinnacle moment. I shall bring with me the control methods for isolating qi and enter the space. I'll declare that I wish to maintain communication even whilst they are energized, and when I sense their recognition, I will allow qi to flow in the space while I am still within. Through a slight danger it will be a show of faith, and this will bridge the final distance needed to begin earnest communication. Look forward to my next entry, for it will be a monumental one!

              <hr style="height:5px;border:none;color:#333;background-color:#333;">
              Year 94 of the Jinshu Calendar. Researcher Ju Jenshi. I have repaired operation to a spatial device left in the hands of the star observers. Upon inspection of the internal space I found the remains of a man and a beast within. Without these logs, identification would have been impossible. Reading through the research of this man leads me to believe his mental state was in dire disorder, and his goals foolish. Further speculation or experiments are hereby forbidden. These records are left accessible to future observers to warn of the dangers young, brash, foolishness can bring.`,
            },
          ],
        },
        {
          name: 'Changes to the Continent',
          condition: `1`,
          books: [
            {
              title: `Linghe and Qi`,
              author: `Fei Ling`,
              contents: `Year 188 of the Gian Calendar.
              Recently I've been persuing an interesting hypothesis I've had in mind for almost two centuries now. I was very young when the ascension of Progenitor Diao Gian occurred. At that time I was still with my parents, barely celebrating my 13th birthday. I was born blessed, so I had already stepped on the perilous path that is cultivation, and I remember thinking that things were hard back then. I may be misremembering the specifics, it was so long ago, but something I recently experienced on a trip of mine not too long ago brought this thinking back.
              
              For the first five years following Progenitor Diao Gian's ascension, festivals were held every year in rememberance and worship of her splendor and grandor, so on and so forth. During that festival a hugely expansive formation would be activated for a few hours, congregating qi to the point of thick mists, for which all the visitors could absorb and cultivate with. At that time, my late father was being buried within a family tomb near the capital. In an attempt to cheer me up, my mother brought me to the festival. I'll never forget the blinding lights, and the moment the formation was fully active. That memory is what resurfaced as I went on a trip just recently. My status as a Star Observer and disciple of the Nine Mountains earned me lodging at a local hegemon power to the far east. They granted me a cultivation chamber with their finest qi gathering formation within it. One that was markedly less complex than a city encompassing one, of course.
              
              However, this formation collected far more qi than anything I'd used personally before. In fact, so much so I questioned if my own Nine Mountain sect was the poor, destitute underling of this power. There may be warrant to the fact the one in my youth covered a vast area and simply could not compete, but I refuse to believe the pinnacle city of Linghe, perched on its blessed well of qi and with much of its wealth for the year, could not compete with this small power on arid land. This is the crux of my hypothesis.
              
              How does the world produce such stunning individuals like Progenitor Diao Gian, Ying Meihua, or Dong Tiang while at the same time failing to raise any individuals even close to their level. How is it that no progenitor ever appeared at the same time as another? My theory is that the world simply cannot support any more beings at their level once they appear. Additionally, their power is so vast it affects everywhere in the world as we know it! If I just cultivate on a nearby mountain, even my own power is enough to suck the surroundings of qi within hours. Imagine someone incomparably higher than me attempting to cultivate!
              
              As such, my current running theory is that upon ascension the world is no longer struggling to survive, no longer overdrafting itself to support a being like our great progenitors. The qi of the world can once again flourish, and great figures can rise up once more. Even desolate areas become at least somewhat qi rich in the following centuries, perhaps millenia after their ascension. I must go into further research on this matter, and will thus go on a short journey once more to attempt to test this theory.`,
            },
            {
              title: `Deep Mine Qi Sampling`,
              author: `Fei Ling`,
              contents: `Year 191 of the Gian Calendar.
              As a continuation of my previous work, I begin this journal to detail my new findings. I received a sudden summons from the sect council, which temporarily had me in charge of the Yinying Mine within the sect. I learned that my post's predecessor attempted a delve to rescue some foolish disciples who went too far with too few torches. His end is tragic, as he arrived too late. Not only did he fail to save those juniors, they had long since been corrupted and fell upon him on his arrival. Regardless, with my new post I was rather limited in my ability to research until recently.
              
              The area is drab, dark, gloomy, and filled with tainted energy. However, if you can purfiy the energy before absorbing it, you dont even need qi gathering formations down here even for someone at my level. I couldn't understand what was sourcing such immense qi, so my recent studies resulted in innumerable expeditions deeper into the mine. Unlike my predecessor, I never dove unprepared. Nor did I pamper the disciples I oversaw. I would not be a repeat of the past. If they dove unprepared, then it is their own fault they never return. After countless comparisons within the winding tunnels, I found it truly was as I thought. The deeper into the earth you traveled, the denser the qi was.
              
              My only problem now is sourcing the cause. I traveled through all mapped locations first and never once did it feel like I was approaching an area of higher density. The only constant in the search was simply by going deeper, except I have already reached my safe limit. Any further and I risk being attacked while suppressing the invasive energy and losing my mind like many before me. As I don't fancy seeking death, I'll pass this investigation forward. I hope one day, someone powerful enough to delve deeper than I can solve this mystery.`,
            },
            {
              title: `Wider Range of Beasts`,
              author: `Xiao Yuanshu`,
              contents: `Year 477 of the Meihua Calendar.
              With my final years approaching, I have been reflecting on this world and it changes over the course of my life. The cities grew more powerful, even the villages can produce geniuses. The qi has grown denser and more people can fight to protect what they love. The dangers have only increased however, as we aren't the only beings who benefit from that. In my trips through my lifetime I've encountered a truly broad spectrum of beasts across the land, I was quite well traveled, comes with the job you see. What struck me hardest was not the splendor of the world, but how starkly an area I hadn't visited in decades changed.
              
              I believe this was back some 200 odd years, I visited a quaint little village, just south of the coast of Lake Feiteng. I fondly recall how they used to serve a unique pastry filled with fruit jams made from what each person grew in their courtyards at the time. Tragically, my travels brought me back to the area recently, reports of overbearing cultivators trying to expand their influence and control at the cost of commoners. Many cases these days, truly deplorable. Regardless, upon my arrival I happened to find myself approaching a rather sizable city instead, one besieged by spirit beasts to boot! My actions were likely ultimately unneeded, but lending a hand made what is a horrific event for them, vanish instantly. As I spent time resting in a tavern following the battle, I assessed those beasts and could not figure out what was off about the wave. It was only after completing my mission that had me there that I realized those beasts mostly weren't the ones that proliferated this area in the past.
              
              This got my old blood flowing once more, I sensed an opportunity to learn more of Linghe and its secrets. I began pouring over sect records that detailed countless known species of beasts that control many parts of the world. Luckily the diligence of these authors saved me quite some trouble, they included many dates when they beasts appeared as well. Just as I had thought the old beasts that terrorized that small village were predominant beast of my time for that area. It was only 30 years ago that these new beasts rose up to nearly replace them. In almost all metrics, the new beasts are stronger and fiercer than the old, but I cannot find any records of where they came from. Did they migrate here? Why did such powerful beasts appear in the area? Much to uncover.
              
              What an odd place for a breakthrough! I was called to do some edits to my past depictions of firmament beasts and the threat fallen stars hold, and I found a truly interesting connection. As I was perusing other records so as to ensure my own data was correct, one of the dates really stuck out to me. A certain 30 years ago, a fallen star impacted rather close to that village I mentioned. Their growth since I last visited helped prevent any major damages, which is good for them, but I find it quite curious that the impact and appearance of the new beast coincide.
              
              Upon realizing the possibility, I gathered more journals to pore over, including Beasts and Their Appearances, The Beasts of Linghe, and Beasts 101. If there was a journal detailing the last millenia of beasts, I was reading it. The more I discovered the more shocked I became. Areas with sparse qi and almost no life suddenly had beasts appear in that region shortly after a star impact. Perhaps they stuck around for only a decade, maybe even only a century, but they appeared! What is the correlation?
              
              While I have made this connection by drawing from conclusive dates, I have no idea why it's occurring. Do the firmament beast stragglers copulate? With their wanton for destruction, would they? Do the energies of the star change the creatures of the area? But then why were empty arid zones suddenly filled with beasts? It doesn't make much sense, but until the moment I pass I will continue trying to find the key to this conundrum.`,
            },
            {
              title: `Sudden Empowerment of Certain Beast Species`,
              author: `Ju Jenshi`,
              contents: `Year 168 of the Jinshu Calendar.
              I was recently assigned an extermination mission, located just south of the empire. A brood of bird like beasts have a roost, from which they frequently fly down from and terrorize merchants that utilize a road that passes within a few miles of it. I remember in my younger years it being there, but it was never much of a problem back then, so I couldn't understand why a cultivator at my level was needed for those beasts. As I arrived near the area I instantly understood, however.
              
              The aura of the area had completely changed. The qi was thick and oppressive almost, it was totally different. As I approached the roost, I was assaulted with constant and ruthless frequency, these old bird brains never had this level of aggression. Reaching the landings of the various mountains, I cleared away many of these bird beasts and their nests, yet to discover anything that could lead to such a drastic change. Even members of the Immortal Fang haven't come to clean up, as these beasts show no signs of being realmbreakers, and yet their power is unlike anything it was before. Miles deep into their territory, the only thing I find is the meteoric remnants of a fallen star. Was this what caused them to change? I've never heard of beasts utilizing cultivation resources however, let alone cultivate with qi apart from realmbreakers, which I remind you, has already been dismissed.
              
              With my task completed, I returned to brood over this matter. If the only difference was a star nearby, what prevents other species from changing like this? To what extent can this happen? There is a severe lack of catalogues on information of this phenomenon, so I can't say for certain the root cause. I found two other instances, and both times the beasts leapt multiple realms nearly overnight and caused some major damages. Those birds were stronger, yes, but not nearly at the level of cataclysmic change like these other records. What is the link? Why has it happened only so seldomly in history, what is different about those stars, or those impact sites?`,
            },
          ],
        },
      ],
    
      position: { x: 0.6086449760761322, y: 0.2834510999532864 },
},
    {
      kind: 'altar',
      condition: astronomerJiaAltarUnlocked,
      buff: {
        name: 'Meditative Shield',
        icon: iconAsset,
        canStack: true,
        stats: {},
        beforeTechniqueEffects: [
          {
            kind: 'barrier',
            amount: {
              value: 0.25,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          barrierBoost: {
            value: 5,
            stat: undefined,
          },
        },
      },
    
      position: { x: 0.23514783142199655, y: 0.7974755034933494 },
},
  ],
  reputationName: fallingStarObservatoryName,
};
