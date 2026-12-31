import { yuMaiCoreDemolitionMethodManual } from '../../manuals/worldManuals/yuMaiCoreDemolitionMethod';
import { bloodRenewalExercisesOfYuMaiManual } from '../../manuals/worldManuals/bloodRenewalExercisesOfYuMai';
import gateOfSlaughterSceneImage from '../../../assets/locations/isometric/gateOfSlaughter.jpg';
import { GameLocation } from '../../../types/location';
import {
  beastFilledRuinsName,
  bonePileAltarName,
  burningCoreName,
  buzzingRuinsName,
  collapsedRuinsName,
  fallingStarObservatoryName,
  firstMountainName,
  fourthMountainName,
  gateOfSlaughterName,
  heavenlySwordSectName,
  jadeSerpentSectName,
  mechanizedRuinsName,
  nineMountainSectName,
  refuseShowerHiddenBaseName,
  rogueTradeHubName,
  secondMountainName,
  shenHendaCityName,
  shenHendaSectBranchName,
  shenTianCourtName,
  shugouChasmName,
  wastelandWorkshopName,
} from '../locationNames';

import icon from '../../../assets/locations/icon/gateOfSlaughter.png';
import bg from '../../../assets/locations/bg/gateOfSlaughter.png';
import { fruitsIII, fruitsIV } from '../../items/fruit/fruits';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { shimmeringCopperite } from '../../items/material/copper';
import { thickFur } from '../../items/material/fur';
import { dragoneyeGold } from '../../items/material/gold';
import { thickHide } from '../../items/material/hide';
import { hardScale } from '../../items/material/scale';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { shardsIII, shardsIV } from '../../items/technique/shard';
import { shenHendaTransportSeal } from '../../items/transportSeals/shenHendaTransportSeal';
import { southernWasteEntrance } from './northernWastes';

import altarBuffIcon from '../../../assets/altar/meditativeRestoration.png';
import { resonanceQuartz } from '../../items/material/resonanceQuartz';
import {
  astronomerJiaAltarUnlocked,
  rogueTradeHubAltarUnlocked,
  shenHendaAltarUnlocked,
} from '../../flags/unlockFlags';
import {
  chasmAltarComplete,
  shenTianCourtUnlocked,
  tidaoFengAltarUnlocked,
  vaultRepaired,
} from '../../quests/questFlags';
import { secretAltarMapStudied } from '../../flags/coreFormationVaultFlags';
import {
  azuriteRuinAltarUnlocked,
  beastRuinsAltarUnlocked,
  bonePileAltarUnlocked,
  burningCoreUnlocked,
  buzzingRuinsAltarUnlocked,
  compressionAltarBuilt,
  foundersMarkBeaten,
  qiPoolRuinsAltarUnlocked,
  secondMountainAltarUnlocked,
} from '../../flags/eventFlags';
import { ziLiangRefuseCleared } from '../../characters/ziLiang/ziLiangFlags';
import { compressionAltarRoom } from '../../house/compressionAltarRoom';
import { flag, itemFlag } from '../../../util/flag';
import { reputationTierToReputation } from '../../../types/stat';
import { trialsPassed } from '../../quests/trialsOfWorthinessQuest';

export const gateOfSlaughterOpen = 'gateOfSlaughterOpen';

export const gateOfSlaughter: GameLocation = {
  locationArt: gateOfSlaughterSceneImage,
  name: gateOfSlaughterName,
  battleArena: 'outpostYard',
  description:
    'The walls of this side of the city are pocked with defensive installations, each mounted with a bristling array of artefact-weapons. The deadly beasts that swarm from the Northern Wastes beyond break against this protection each year, and the seas of blood such an encounter leaves behind have stained the grounds around the gate a deep and enduring crimson.',
  image: bg,
  icon: icon,
  screenEffect: 'sparkle',
  music: 'Shenhenda',
  ambience: 'Market',
  size: 'small',
  reputationName: shenHendaCityName,
  position: { x: -178, y: -2925 },
  unlocks: [
    {
      condition: gateOfSlaughterOpen,
      location: southernWasteEntrance,
      distance: 10,
    },
  ],
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.22412074700686457, y: 0.746168405654322 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: hardClaw.name, stacks: 5 },
          { name: thickFur.name, stacks: 5 },
          { name: thickHide.name, stacks: 5 },
          { name: hardBone.name, stacks: 5 },
          { name: hardScale.name, stacks: 5 },
          { name: dragoneyeGold.name, stacks: 1, valueModifier: 4 },
          { name: healingPillMap.qiCondensation.name, stacks: 5 },
          { name: regenPillMap.qiCondensation.name, stacks: 5 },
          ...fruitsIII.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: shimmeringCopperite.name, stacks: 1, valueModifier: 4 },
          { name: shenHendaTransportSeal.name, stacks: 5, valueModifier: 2 },
        ],
        coreFormation: [
          { name: healingPillMap.coreFormation.name, stacks: 5 },
          { name: regenPillMap.coreFormation.name, stacks: 5 },
          ...fruitsIV.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIV.map((e) => ({ name: e.name, stacks: 5 })),
          { name: resonanceQuartz.name, stacks: 1, valueModifier: 4 },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [
          { name: yuMaiCoreDemolitionMethodManual.name, stacks: 1, reputation: 'friendly' },
          { name: bloodRenewalExercisesOfYuMaiManual.name, stacks: 1, reputation: 'respected' },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.25,
      refreshMonths: 1,
    
      position: { x: 0.39770211917724585, y: 0.6601892735061874 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.7163991677775424, y: 0.4853650381383128 },
},
    {
      kind: 'altar',
      buff: {
        name: 'Meditative Restoration',
        icon: altarBuffIcon,
        canStack: true,
        stats: undefined,
        onRoundEffects: [
          {
            kind: 'heal',
            amount: {
              value: 0.1,
              stat: 'maxhp',
              scaling: 'stacks',
            },
          },
        ],
        stacks: 0,
      },
      breakthroughReward: {
        combatStats: {
          healingBoost: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.6892896458071186, y: 0.8295866732345171 },
},
    {
      kind: 'rumours',
      traderName: 'Old Huo the Altar-Mapper',
      rumours: [
        {
          key: 'gateOfSlaughter_firstMountain',
          title: 'Altar at the First of Nine',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `Working a gate this busy, you gather things in pieces. People like to talk, and those of the Nine Mountains are no different. There is something up on the first of their peaks, past the trial road only their own may walk, a stone where the qi gathers thick. Every one shuts his mouth the moment he catches me leaning in, but it is there. I'd stake my bones on it.`,
          foundCondition: `${trialsPassed} || ${`altar_` + flag(firstMountainName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_secondMountain',
          title: 'A Fairies Secret',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `The man who gave me this spent fifteen years hauling needles and silk-thread up the Nine Mountains' second road, until the artificer he served stopped answering her gate. The Needle Fairy, he called her, and being turned out after all that loosened his tongue across my counter. By his account she keeps a cave sealed on the lower slopes, a stone older than the sect itself shut inside it. How to get into that fairy's sanctuary was beyond the man, and beyond my knowledge too.`,
          foundCondition: `${secondMountainAltarUnlocked} || ${`altar_` + flag(secondMountainName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_fourthMountain',
          title: 'The One They Say Out Loud',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `This is the one I barely had to work for. A fresh disciple stopped to buy a road-map south and bragged about his sect the whole while I drew it. Among the boasting was a cultivation seat up on their fourth peak, above the forges, open to anyone in their colours who will make the climb. He said it as easily as he gave me his name. If you already stand well with the Nine Mountains, this may be the cheapest qi you ever earn.`,
          foundCondition: `${foundersMarkBeaten} || ${`altar_` + flag(fourthMountainName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_tidaoFeng',
          title: 'The Sealed Chambers',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A cultivator came to my counter two winters back trying to sell what he knew of the Fifth Elder's chamber, and being the enterprising man I am I took him up on that. Now, he said that Tidao Feng, fifth of the Nine Mountain elders, holds the key to a hidden altar deep within that labyrinth of a sect. Well, he swore there was two, the other sitting in the branch in the very city. I could never confirm it, and he charged far too much for what that tidbit was worth. But I have sold the tale a half dozen times since. So I guess fair is fair.`,
          foundCondition: `${tidaoFengAltarUnlocked} || ${`altar_` + flag(nineMountainSectName)} || ${`altar_` + flag(shenHendaSectBranchName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_auction',
          condition: 'hardmode',
          title: 'The Blueprint',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `Three seasons back I had a strange group come through here, flush with cash and indulging their every vice. Being the kind gentleman I am, I graced them with my presence and allowed them the honour of quenching my thirst. During the night the truth started to spill. A contract of design, more valuable than anything they'd been commissioned to make before. An altar, of the sort that can draw from the household formations of any cultivators home. And my old nose immediately knew who had the funds for an endeavour like that. The Chenmai. Another of their schemes to line their pockets no doubt.`,
          foundCondition: `${itemFlag('Blueprint: ' + compressionAltarRoom.name)} >= 1 || storage_${itemFlag('Blueprint: ' + compressionAltarRoom.name)} >= 1 || ${compressionAltarBuilt} >= 1 || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_shenHendaStreet',
          title: 'The Man Who Sells Years',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A bounty man I have known for years sat at my counter grey in the face and told me he had spent a night chasing a ghost. There is a fellow who works the back alleys of Shen Henda, quiet, who picks out men with coin and waylays them with an altar opportunity. My friend trailed him for the bounty in it, lost him in a dead-end alley, turned, and found the man at his shoulder, asking the same of him. He let that contract lie. He only wanted it written down somewhere, so onto my map it went. Those who pay the man, they say, get the value they paid for. A rarity in this world, and a risk to boot. But if you have the coin and the courage, it is an opportunity worth taking.`,
          foundCondition: `${shenHendaAltarUnlocked} || ${`altar_` + flag(shenHendaCityName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_bonePile',
          title: 'The Flame Under the Bones',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A scavenger sold me a map last spring with the Bone Pile ringed twice and a single word beside it I had to ask after. From the road the place is a heap of old carcasses and little else. He swore it runs deeper, that beneath it, past whatever keeps watch down there, a small chamber holds a flame that burns with nothing to feed it and a stone older than city. Someone tended that stone once and walked into the dark to stay. He sat at it himself, as long as his nerve lasted. The flame turned toward him, he told me, and he was up the stairs before it finished looking.`,
          foundCondition: `${bonePileAltarUnlocked} || ${`altar_` + flag(bonePileAltarName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_refuseShower',
          title: 'Under the Detritus',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A waste-hauler stopped through and traced me the deep runs under the Refuse Shower with a finger I would rather he had kept to himself. He swears the channels drop far past the higher places the scavengers patrol, and that with a local who knows the turns to lead you the lowest of them open into a chamber with a cultivation stone humming in the dark. He left the reek of the place on my counter for a week.`,
          foundCondition: `${ziLiangRefuseCleared} || ${`altar_` + flag(refuseShowerHiddenBaseName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_fallingStarObservatory',
          title: 'The Astronomer and the Stones',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `We don't often get visits from those of the south. Especially not from that elevated plateau where the Falling Star Observatory sits. But a scholar from there came through last season, and he was eager to share what he knew of the place. The observatory is a marvel of engineering, he said, built to withstand the fiercest storms and the most deadly of firmament beasts. Beneath it, hidden from view, lies a chamber where the stars themselves seem to shine brighter. A cultivation stone rests there, pulsing with celestial energy. Getting to it is no easy feat however, as only the most trusted of the staff are allowed into its depths.`,
          foundCondition: `${astronomerJiaAltarUnlocked} || ${`altar_` + flag(fallingStarObservatoryName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_burningCore',
          title: 'The Heart of Flame',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A fisherman came in some decade ago, and I immediately knew his grounds. The Feiteng Lake, given his hairless and shrivelled look. Made this old man look positively young! But the man had a tale to tell, and you know me, I was all ears. He said that deep in the lake, past the reach of any boat, there is a cavern where a flame burns with no fuel, a fire that dances beneath the water itself. At the heart of that flame, he claimed, lies a cultivation altar that radiates intense heat and energy. Sadly the rest of his story is lost as he managed to get himself so worked up about the place that he had a heart attack right there at my counter. I haven't seen him since, but the story of the burning core has become a popular one among the fishermen who frequent this gate.`,
          foundCondition: `${burningCoreUnlocked} || ${`altar_` + flag(burningCoreName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_shugouChasm',
          title: 'The Treasures in the Walls',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `If you are looking for secrets you can go no better than the Shugou Chasm. Deadly place, sure, but that just means few explore it. Last report I had was from a Heavenly Sword disciple who swore the chasm walls were riddled with hidden chambers. Within one he found natural qi-springs, the sort we build whole complexes around. A bit of effort, a bit of knowledge, and a good pair of climbing gloves, and you might just find one of those chambers for yourself.`,
          foundCondition: `${chasmAltarComplete} || ${`altar_` + flag(shugouChasmName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_wastelandWorkshopVault',
          title: 'The Forge That Will Not Sleep',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `I used to drink with a salvager who came back from the deep Wastes lit up about the Wasteland Workshop, the domain of the Forge Lord. From what I hear the old man has holed up in its vault for nigh on a decade now, and its forges never sleep. But some like my salvager friend try to slip in on the quiet, see what treasures can be liberated whilst the master of the place is distracted. He said in his wanderings he found a room inscribed with formations, and a altar standing in its middle. He thought that knowledge would earn a pretty penny to the right buyer. Seems he was right.`,
          foundCondition: `${vaultRepaired} || ${`altar_` + flag(wastelandWorkshopName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_buzzingRuin',
          title: 'The Stones That Hum',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A scout out of the research camp spent her rest-day at my counter because the buzzing had got into her teeth days back and stayed there. There are some azurite ruins that sit half-sunk in the shifting sands west of here, and a buzzing sound climbs out of the ground itself, day and dark. She swore the stones tremble with nothing laid against them, and that an ear pressed to one catches something below, working away patient and steady. She kept to the perimeter and turned for camp. Whatever qi a thing that loud sheds, she wanted no part of standing near enough to feel it notice her.`,
          foundCondition: `${buzzingRuinsAltarUnlocked} || ${`altar_` + flag(buzzingRuinsName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_collapsedRuin',
          title: 'The Walls With Scars',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A young cultivator swaggered up to my stall a month back, fresh out of a ruin where the cliffs give way to the deep Wastes, and told the whole market how the very air in there cut a man who stepped wrong. He thought it a fine joke. He came through again this week gone quiet, a clean cut healed into each palm, left and right alike, and changed the subject when I asked which wall had marked him. Arrogance and stupidity like that only come from a fool seeking to find something worth finding, and I have no doubt there is something worth finding in that ruin. But if you go, be sure to watch your step.`,
          foundCondition: `${qiPoolRuinsAltarUnlocked} || ${`altar_` + flag(collapsedRuinsName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_beastFilledRuin',
          title: 'The Den That Will Not Empty',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `An Immortal Fang man hauled one of his hunters to my counter half to sober him and half to argue him out of the Beast-Filled Ruin. The fellow had given half a year to clearing it and wore every month of it in scars. The beasts hold to one inner chamber, he said, circling, and however many he put down, a season away filled the room to the rafters again. Something in there calls them, he was certain, though his guesses had long run dry. The Fang man bought his drink and his passage home. The hunter kept turning his eyes back toward the Wastes the whole while.`,
          foundCondition: `${beastRuinsAltarUnlocked} || ${`altar_` + flag(beastFilledRuinsName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_mechanizedRuin',
          title: 'The Traps That Still Bite',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `An Immortal Fang hunter tried to sell me a scrap of dark metal off the floor of the Mechanized Ruin, the deepest of the Wastes ruins, a maze of old machinery the talk says never wholly stopped moving. Triggers and blades and hooks wait in the floor of it, primed a thousand years and keen yet. He laid the scrap on my counter, named a price, then took it back, carried it to the bridge, and let it fall into the river. It had ridden warm in his pocket the whole road home, he said, warmer than dead iron has cause to be, and he wanted it off him worse than he wanted my coin.`,
          foundCondition: `${azuriteRuinAltarUnlocked} || ${`altar_` + flag(mechanizedRuinsName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_shenTianCourt',
          title: 'The Court Above the City',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `An archivist of Shen Tian Court once cleared a debt with me in words, the only coin he had to spare. Years back I turned up a city plan he had given up for lost, and he squared it by telling me what stands in the high court, though walking me in was past even him. A compression altar sits up there behind the noble houses' private archives, as old as the oldest parts of that floating place. Now the secret the archivist mentioned is that there are none who can claim a right to ownership over that ancient chamber, so it is open to any willing to seek its depths out.`,
          foundCondition: `${shenTianCourtUnlocked} || ${`altar_` + flag(shenTianCourtName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_sealedSanctuaryAltars',
          title: 'The Three Outer Altars',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A Nine Mountain disciple bought a road-map from me and started talking about the old maps in the sect's treasure vault while I rolled it up. One caught my interest. The Sealed Altar Survey, he called it, showing a compression sanctuary beyond Mountainview Pass. Three outer altars were marked on it, by a waterfall, a spring above the terraces, and bell towers on a wooded ridge. I asked whether he'd visited any of them. He'd only seen the survey in the vault. Still, I've sold maps older than that boy's grandfather, and some of the best roads on them are long overgrown. An altar could sit out there for centuries while everyone walks past on the newer road.`,
          foundCondition: `${secretAltarMapStudied} || ${`altar_` + flag('Cascading Rampart Altar')} || ${`altar_` + flag('Confluence Spring Altar')} || ${`altar_` + flag('Three-Bell Watch Altar')} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_rogueTradeHub',
          condition: 'hardmode',
          title: 'Better Odds, Heavier Price',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A smuggler I have done straight business with for years paid down part of a map-fee with this, knowing I deal in strange tips. Out at the Rogue Trade Hub, he said, the same alley trade runs as in Shen Henda, only the man there charges far steeper. It is the same sort of fellow in the same sort of alley, with a different gift across the table. Luck, the smuggler named it, the kind that rolls the dice your way and sets your blade where you aim. He carried coin enough to buy it. Whether he spent it he kept behind his teeth, and I have learned to let a man who pays on time keep his secrets.`,
          foundCondition: `${rogueTradeHubAltarUnlocked} || ${`altar_` + flag(rogueTradeHubName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_heavenlySwordSect',
          condition: 'hardmode',
          title: 'Behind the Sword Sect Door',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A wandering swordsman drank slow at the next table the night before he quit this region for good, and a man leaving for good talks easy. The Heavenly Sword Sect keeps a chamber, he said, that most of their own are never shown. The door opens for outsiders the sect warms to and holds fast against the rest. The stone within is plain and the room around it bare. He spent years hoping it would open for him and made his peace when it stayed shut. He told it level and clear, a grudge long since set down.`,
          foundCondition: `${flag(heavenlySwordSectName)} >= ${reputationTierToReputation.friendly} || ${`altar_` + flag(heavenlySwordSectName)} || realm > coreFormation`,
        },
        {
          key: 'gateOfSlaughter_jadeSerpentSect',
          condition: 'hardmode',
          title: 'The Bloom in the Jade Halls',
          cost: 2000,
          costRealm: 'coreFormation',
          hint: `A herbalist out of the Jade Forest laid a roll of cuttings on my counter to trade, and the blooms crushed into his sleeves shone a colour that grows under no sun I know. That set us talking. Deep in the Jade Serpent Sect's halls, he said, there is a chamber where things grow with no business growing underground, flowers that open away from the light and vines that take a fresh grip the moment your back is turned. A cultivation stone sits half-swallowed in the heart of all that green. The sect speaks of the place only to those they have drawn in close, and they had drawn him very close indeed. The stains on his sleeves vouched for him.`,
          foundCondition: `${flag(jadeSerpentSectName)} >= ${reputationTierToReputation.friendly} || ${`altar_` + flag(jadeSerpentSectName)} || realm > coreFormation`,
        },
      ],
    
      position: { x: 0.8824841591189403, y: 0.5085979132148134 },
},
  ],
};
