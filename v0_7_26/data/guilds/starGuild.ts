import { Guild } from '../../types/guild';
import { tr } from '../../util/translation';
import { astronomerJiaName } from '../characters/characterNames';
import { observerReceptionist } from '../characters/observerReceptionist';
import { joinedObservers, observerRecipes } from '../flags/guildFlags';
import { starObserversName } from '../locations/locationNames';
import { fifthMountain } from '../locations/sect/fifthMountain';
import { rank1, suppliesQuestXidianMO } from '../quests/starObservers/tasks/rank1';
import icon from '../../assets/ui/location/buildings/star-observers.png';
import largeIcon from '../../assets/guilds/star-observers-large.png';
import background from '../../assets/locations/bg/starObserversBG.png';
import { Cached } from '@mui/icons-material';
import { twistedRemnant } from '../items/tokens/twistedRemnant';
import { itemFlag } from '../../util/flag';
import { rank2, suppliesQuestXidianQC } from '../quests/starObservers/tasks/rank2';
import { rank3, suppliesQuestXidianCF } from '../quests/starObservers/tasks/rank3';
import {
  rank4,
  twistedGorashiQuest,
  twistedRatascarQuest,
} from '../quests/starObservers/tasks/rank4';
import { rank5 } from '../quests/starObservers/tasks/rank5';
import { pulseHealPillSMap } from '../items/pills/combatPills/pulseHealPill';
import { ironskinPillSMap } from '../items/pills/combatPills/ironskinPill';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import {
  firmamentsCycle,
  firmamentsCycleIII,
  firmamentsCycleIV,
  firmamentsCycleV,
} from '../items/talisman/firmamentsCycle';
import { worldyImpact } from '../quests/starObservers/promotion/worldyImpact';
import { xidianOutpostDestroyedFlag } from '../quests/fallenStarDevastation/questFlags';
import {
  accursedStarsGrace,
  corruptedBlessing,
  corruptedStabilization,
  invasiveFusion,
  invasiveRefine,
  overbearingStabilization,
  temptationsFusion,
  temptationsRefine,
} from '../crafting/starObserverActions';
import { reactiveStance } from '../techniques/none/starObservers/rank1/reactiveStance';
import { energyResonance } from '../techniques/none/starObservers/rank1/energyResonance';
import { lifeSavingTalisman } from '../techniques/none/starObservers/rank1/lifeSavingTalisman';
import { reflectiveCurse } from '../techniques/none/starObservers/rank2/reflectiveCurse';
import { lifeForceIgnition } from '../techniques/none/starObservers/rank2/lifeforceIgnition';
import { linkCombo } from '../techniques/none/starObservers/rank2/linkCombo';
import { waningRevolt } from '../techniques/none/starObservers/rank3/waningRevolt';
import { franticFortification } from '../techniques/none/starObservers/rank3/franticFortification';
import { karmicReprise } from '../techniques/none/starObservers/rank3/karmicReprise';
import { firmamentCleanse } from '../techniques/none/starObservers/rank4/firmamentCleanse';
import { isolationSpace } from '../techniques/none/starObservers/rank4/isolationSpace';
import { linkingMeridians } from '../techniques/none/starObservers/rank4/linkingMeridians';
import { silentDuty } from '../quests/starObservers/promotion/silentDuty';
import { cosmicPlundererTrial } from '../quests/starObservers/promotion/cosmicPlundererTrial';
import { twistedMapByRealm } from '../items/localMaps/localMaps';
import { theStarThatRemained } from '../quests/starObservers/promotion/theStarThatRemained';
import { allOutAttack } from '../techniques/none/starObservers/rank5/allOutAttack';
import { alliedFormation } from '../techniques/none/starObservers/rank5/alliedFormation';
import { starbreakingWedge } from '../items/talisman/starbreakingWedge';

export const starGuild: Guild = {
  name: starObserversName,
  displayName: tr('Star Observers', {}, 'guild'),
  description: `The Star Observers were established on orders from the Nine Mountain Sect to record fallen stars, support the people caught near their impacts, and raid each star until it disappears. Recovered materials fund the work. Observer teams remain after other star raiders have claimed what they came for, breaking the valueless fragments and using condensed qi to accelerate the star's decline.`,
  icon: icon,
  largeIcon,
  image: background,
  backgroundLocation: starObserversName,
  screenEffect: 'dust',
  ranks: {
    0: '<i>Prospective Stargazer</i>',
    1: 'Comet Chaser',
    2: 'Stellar Collector',
    3: 'Astral Gatherer',
    4: 'Cosmic Plunderer',
    5: "Linghe's Watcher",
  },
  token: twistedRemnant,
  rankShop: {
    1: [
      {
        name: pulseHealPillSMap.meridianOpening.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: ironskinPillSMap.meridianOpening.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: firmamentsCycle.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: invasiveFusion.name,
        stacks: 1,
        tokenCost: 8,
      },
      {
        name: invasiveRefine.name,
        stacks: 1,
        tokenCost: 8,
      },
      {
        name: reactiveStance.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: energyResonance.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: lifeSavingTalisman.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: twistedMapByRealm.meridianOpening.name,
        stacks: 5,
        tokenCost: 1,
      },
    ],
    2: [
      {
        name: pulseHealPillSMap.qiCondensation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: ironskinPillSMap.qiCondensation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: firmamentsCycleIII.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: corruptedStabilization.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: corruptedBlessing.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: reflectiveCurse.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: lifeForceIgnition.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: linkCombo.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: twistedMapByRealm.qiCondensation.name,
        stacks: 5,
        tokenCost: 4,
      },
    ],
    3: [
      {
        name: pulseHealPillSMap.coreFormation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: ironskinPillSMap.coreFormation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: firmamentsCycleIV.name,
        stacks: 1,
        tokenCost: 24,
        hiddenPotential: 4,
      },
      {
        name: temptationsFusion.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: temptationsRefine.name,
        stacks: 1,
        tokenCost: 16,
      },
      {
        name: waningRevolt.name,
        stacks: 1,
        tokenCost: 24,
      },
      {
        name: franticFortification.name,
        stacks: 1,
        tokenCost: 24,
      },
      {
        name: karmicReprise.name,
        stacks: 1,
        tokenCost: 24,
      },
      {
        name: twistedMapByRealm.coreFormation.name,
        stacks: 5,
        tokenCost: 6,
      },
    ],
    4: [
      {
        name: pulseHealPillSMap.pillarCreation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: ironskinPillSMap.pillarCreation.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: firmamentsCycleV.name,
        stacks: 1,
        tokenCost: 32,
        hiddenPotential: 5,
      },
      {
        name: accursedStarsGrace.name,
        stacks: 1,
        tokenCost: 24,
      },
      {
        name: overbearingStabilization.name,
        stacks: 1,
        tokenCost: 24,
      },
      {
        name: firmamentCleanse.name,
        stacks: 1,
        tokenCost: 32,
      },
      {
        name: isolationSpace.name,
        stacks: 1,
        tokenCost: 32,
      },
      {
        name: linkingMeridians.name,
        stacks: 1,
        tokenCost: 32,
      },
      {
        name: twistedMapByRealm.pillarCreation.name,
        stacks: 5,
        tokenCost: 10,
      },
    ],
    5: [
      {
        name: pulseHealPillSMap.lifeFlourishing.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: ironskinPillSMap.lifeFlourishing.name,
        stacks: 10,
        tokenCost: 1,
      },
      {
        name: condensedQiElixirMap.lifeFlourishing.name,
        stacks: 5,
        tokenCost: 2,
      },
      {
        name: starbreakingWedge.name,
        stacks: 1,
        tokenCost: 40,
        hiddenPotential: 6,
      },
      {
        name: allOutAttack.name,
        stacks: 1,
        tokenCost: 40,
      },
      {
        name: alliedFormation.name,
        stacks: 1,
        tokenCost: 40,
      },
      {
        name: twistedMapByRealm.lifeFlourishing.name,
        stacks: 5,
        tokenCost: 15,
      },
    ],
  },
  interactions: [
    {
      name: `Token Redeem`,
      icon: Cached,
      requiredRank: 1,
      steps: [
        {
          kind: 'text',
          text: `You enter and approach the main desk, drawing the attention of the ${observerReceptionist.name}.`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Good evening {forename}! Have you come to turn in some ${twistedRemnant.name}s?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Yes, turn in 1"`,
              condition: {
                kind: `item`,
                item: twistedRemnant,
                amount: 1,
              },
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'examining',
                  text: `"Of course! Pass it over, and you will have the opportunity to browse our exclusive recipe collection we house here."`,
                },
                {
                  kind: 'flag',
                  flag: observerRecipes,
                  value: `${observerRecipes} + 1`,
                  global: true,
                },
                {
                  kind: 'addGuildApproval',
                  guild: starObserversName,
                  amount: `1/5`,
                },
                {
                  kind: 'removeItem',
                  item: { name: twistedRemnant.name },
                  amount: '1',
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'smiling',
                  text: `"Confirmed! You may visit the recipe library at your leisure."`,
                },
              ],
            },
            {
              text: `"Yes, turn in 5"`,
              condition: {
                kind: `item`,
                item: twistedRemnant,
                amount: 5,
              },
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'examining',
                  text: `"Generous! Pass them over, and you will have the opportunity to browse our exclusive recipe collection we house here."`,
                },
                {
                  kind: 'flag',
                  flag: observerRecipes,
                  value: `${observerRecipes} + 5`,
                  global: true,
                },
                {
                  kind: 'addGuildApproval',
                  guild: starObserversName,
                  amount: `1`,
                },
                {
                  kind: 'removeItem',
                  item: { name: twistedRemnant.name },
                  amount: '5',
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'smiling',
                  text: `"Confirmed! You may visit the recipe library at your leisure."`,
                },
              ],
            },
            {
              text: `"Yes, turn in all"`,
              condition: {
                kind: `item`,
                item: twistedRemnant,
                amount: 1,
              },
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'examining',
                  text: `"Great! Pass them over, and you will have the opportunity to browse our exclusive recipe collection we house here."`,
                },
                {
                  kind: 'flag',
                  flag: observerRecipes,
                  value: `${observerRecipes} + ${itemFlag(twistedRemnant.name)}`,
                  global: true,
                },
                {
                  kind: 'addGuildApproval',
                  guild: starObserversName,
                  amount: `${itemFlag(twistedRemnant.name)}/5`,
                },
                {
                  kind: 'removeItem',
                  item: { name: twistedRemnant.name },
                  amount: twistedRemnant.name,
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'smiling',
                  text: `"Great, I have confirmed your delivery! You may now visit the recipe library at your leisure."`,
                },
              ],
            },
            {
              text: `"No"`,
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'weary',
                  text: `"Oh, alright. Well, if you gather some and want to turn them in, come back and speak with me. I'll be able to let you view our private recipes."`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  rankQuests: {
    1: [
      ...rank1.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
      {
        quest: suppliesQuestXidianMO.name,
        condition: `${xidianOutpostDestroyedFlag} != 1`,
      },
    ],
    2: [
      ...rank2.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
      {
        quest: suppliesQuestXidianQC.name,
        condition: `${xidianOutpostDestroyedFlag} != 1`,
      },
    ],
    3: [
      ...rank3.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
      {
        quest: suppliesQuestXidianCF.name,
        condition: `${xidianOutpostDestroyedFlag} != 1`,
      },
    ],
    4: [
      ...rank4.map(({ quest, location }) => ({
        quest: quest.name,
        // Fifth Mountain unlocks at realm > 4, so its culling quests stay hidden
        // from the task board until the player reaches pillarCreation. Other
        // rank 4 entries target locations that are reachable in coreFormation.
        condition: location === fifthMountain ? 'realm > 4' : '1',
      })),
      {
        quest: twistedRatascarQuest.name,
        condition: `${xidianOutpostDestroyedFlag} == 1`,
      },
      {
        quest: twistedGorashiQuest.name,
        condition: `${xidianOutpostDestroyedFlag} == 1`,
      },
    ],
    5: rank5.map((quest) => ({
      quest: quest.name,
      condition: '1',
    })),
  },
  reputationToPromote: {
    0: 0,
    1: 10,
    2: 15,
    3: 20,
    4: 30,
  },
  promotionQuests: {
    0: {
      title: 'Observing the Heavens',
      steps: [
        //astronomer jia is finally satiated
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'bowing',
          text: `"Welcome honored guest, to the <name>Star Observers</name> guild headquarters. Are you here to submit a request?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"No, I've actually come to join."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Oh? A prospective member, thats wonderful! Give me a mome- Oh! Senior Jia! I regret to say, but I'm working on this {sir/ma'am}'s registration, so you'll need to wait a moment."`,
        },
        {
          kind: 'text',
          text: `From behind you walks ${astronomerJiaName}, an ecstatic smile on his face.`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          pose: 'smiling',
          text: `"Oh don't mind me, I'm acquainted with young {forename} here. I'm just happy to see them here, joining the cause!"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'weary',
          text: `"Acquainted? Oh no, he didn't pester you constantly about joining did he...? That'd be the sixth cultivator this month..."`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          pose: 'worried',
          text: `${astronomerJiaName} coughs awkwardly before quickly saying. "Of course it was not that extreme, they were very willing, I hardly said anything!"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'weary',
          text: `"Of course it wasn't... Anyway you are taking up much of this young cultivator's time, let me finish the registration now, if you'd please."`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          pose: 'weary',
          text: `"Right, right. Ignore me, pretend like I'm not here."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'examining',
          text: `"Now where were we... Right, I was about to explain our duties. We are an organization that works directly under the sect, and any organization, large or small, needs resources. Our duties are to collect specific specialized materials, those that come from beyond the heavens."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Beyond the heavens?"`,
              children: [],
            },
            {
              text: `"How are we supposed to do that?"`,
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'laughing',
                  text: `Laughing a bit before she continues, she says. "Of course, it would be quite the challenge if they didn't come to us."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: `"More specifically, we deal with <name>Fallen Stars</name>. These large masses come crashing into our world from beyond, carrying with them terrifying creatures and a foreign qi. That danger is offset by the astoundingly precious materials that also arrive with them."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'examining',
          text: `"Our job is largely to just skirt the border region of the impact zones and collect whatever is left behind on arrival, as usually we cannot compare to those like the <name>Star Raiders</name>. And that works out well, as most in our organization could not last even a single breath against the creatures that spawn from the star."`,
        },
        {
          kind: 'label',
          label: 'choices',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Star Raiders?"`,
              showCondition: `starRaiders == 0`,
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  text: `"A star raider is anyone who raids fallen stars directly. Most who earn the name are <name>Pillar Creation</name> cultivators seeking materials to stabilize their pillars and reach <name>Life Flourishing</name>."`,
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'weary',
                  text: `"They do not belong to one faction. You will find free cultivators, nobles, sect members, researchers, and Observers at the same impact. Their repeated meetings have produced rules about first arrival and shares, but each person comes for a different reason."`,
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'weary',
                  text: `"Many leave after the valuable material is claimed. Our raiders remain until the star disappears. Whatever brings someone to an impact site, every completed raid gives the surrounding settlements more time."`,
                },
                {
                  kind: 'flag',
                  flag: `starRaiders`,
                  value: `1`,
                  global: false,
                },
                {
                  kind: 'gotoLabel',
                  label: `choices`,
                },
              ],
            },
            {
              text: `"Fallen Stars?"`,
              showCondition: `fallenStarsAsked == 0`,
              children: [
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'smiling',
                  text: `"Still curious?" She says as she laughs lightly. "They are equivalent to doomsdays for cultivators like us. Masses of earth, stunningly powerful qi, and impacts that decimate the areas where the star lands. If you survive, its not likely you will for long."`,
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  pose: 'weary',
                  text: `"They bring with them waves and waves of abhorrent celestial creatures. Their only desire seems to be eradication of all those around them. That's the only thing that holds consistent with every star falling."`,
                },
                {
                  kind: 'speech',
                  character: observerReceptionist.name,
                  text: `"As you progress, you will learn more. For now, all you need to know is that they are quite dangerous, but our job is not to combat them, simply to harvest them after they've been dealt with. If you do your job correctly, there should be little to no danger at all."`,
                },
                {
                  kind: 'flag',
                  flag: `fallenStarsAsked`,
                  value: `1`,
                  global: false,
                },
                {
                  kind: 'gotoLabel',
                  label: `choices`,
                },
              ],
            },
            {
              text: `"Seems... dangerous"`,
              showCondition: `starRaiders == 1 && fallenStarsAsked == 1`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Oh dear, I hope I haven't scared you off" She says with another professional laugh. "In truth, there is some danger, but aren't all opportunities prefaced by danger?"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'worried',
          text: `"Additionally, there should never be a task assigned to you that you can't handle, so if you follow your duties, danger will be greatly mitigated."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Anyway, while we were talking, I took the liberty of finishing your registration. Given your status as a disciple of the sect, I didn't need to ask any of the typical questions or background verifications we do around here. And so, welcome to the ranks {forename}. You are now a proud member of the <name>Star Observers</name>."`,
        },
        {
          kind: 'flag',
          flag: joinedObservers,
          value: '1',
          global: true,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'examining',
          text: `"We post requests for our members here, as well as host a shop for supplies that may assist members in their tasks. Additionally, we deal with stars like I've mentioned aplenty, and so we highly value any part of a beast empowered with that star qi."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: `"Some requests will reward you with items, typically pieces we are finished researching. We also accept these items as a sort of 'validation' of your efforts. If you collect some, you can return to speak to me, I will take them and allow you access to our recipe library. Each submitted token allows you to learn a single one of our recipes, so make sure to choose wisely when you enter!"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"I believe that covers it! Once again, welcome to the team {forename}. I hope to see you frequently, and to rise equally as often through our ranks!"`,
        },
        {
          kind: 'advanceGuildRank',
          guild: starObserversName,
        },
      ],
    },
    1: {
      title: `Worldly Impact`,
      steps: [
        //Introduce celestial dog
        {
          kind: 'setMultiCharacter',
          left: [observerReceptionist.name],
          right: [astronomerJiaName],
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'bowing',
          text: `"Welcome, {forename}. Your efforts have been recorded, and you've acheived results necessary for advancement within the guild. As such, I will just need a moment and I will have your ne-"`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          pose: 'shouting',
          text: `Astronomer Jia bursts in, cutting Shen Ruoyun off. "Miss Ruoyun, I need one of our assosciates. One of our <b>trusted</b> members."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: `"${astronomerJiaName}, I was just in the middle of beginning the promotion process for {mister/miss} {forename} here, can this wait?"`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          pose: 'smiling',
          text: `"Oh? {forename}, that works perfectly! I need you to come with me. I'll introduce you to someone shortly, they've got quite the background and I'd like to form a strong cooperation with them."`,
        },
        {
          kind: 'speech',
          character: astronomerJiaName,
          text: `"{forename} here does not need to remain while things are being processed, so they can simply return when we're finished. Come, this is important, and I can't let this opportunity slip."`,
        },
        {
          kind: 'quest',
          quest: worldyImpact.name,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'weary',
          text: `Sighing in frustration, ${observerReceptionist.name} nods and waves her hand dismissively. "Go on, I'll finish this. Perhaps this will also be an opportunity for you {forename}."`,
        },
        {
          kind: 'clearCharacter',
        },
      ],
    },
    2: {
      title: 'Unspoken Duty',
      steps: [
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"{forename}! Just who I was looking to see. It brings me great pleasure to inform you that you have met the requirements to begin advancement!"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Your commitment is impressive, and the aid you've rendered aplenty. However, for you to take the next step you will truly start to enter into far more dangerous situations."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'worried',
          text: `"In the interest of the safety of all our guild members, we began holding mandatory tests to assess their wit, survivability, and strength."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'examining',
          text: `"As you've progressed, we've taken note of your abilities passed onto us from request takers, and are quite satisfied with your methods to fulfill their, and our, needs."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: `"All that's left is to assess how you'd do in danger. How will you act when you face overwhelming odds? How deep do your reserves of strength go?"`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"I'll begin setting up the trial here, return when you feel you are ready. There is no time limit. There is no attempt limit. All we care about is the end result. That will give us the confidence to allow you to proceed."`,
        },
        {
          kind: 'quest',
          quest: silentDuty.name,
        },
        {
          kind: 'flag',
          flag: observerRecipes,
          value: `${observerRecipes} + 1`,
          global: true,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'bowing',
          text: `"In the meantime, we've granted you your recipe hall privilege early. Perhaps what you need is in there. I humbly await your return." She says, finishing her statement with a respectful bow.`,
        },
      ],
    },
    3: {
      title: `Sundering Realm`,
      steps: [
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Welcome {forename}, you efforts are astounding as always. You have shot up through our ranks faster than I ever imagined when I first welcomed you to the Star Observers."`,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: `"Given your level of dedication, you have once more qualified for a rank up. If you give me some time, I can have the trial prepared for upcoming <name>Cosmic Plunderers</name>.`,
        },
        {
          kind: 'quest',
          quest: cosmicPlundererTrial.name,
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'smiling',
          text: `"Return and speak to me when you have prepared yourself. This one is even fiercer than the last."`,
        },
      ],
    },
    4: {
      title: 'The Star That Remained',
      steps: [
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: 'Shen Ruoyun looks up from a folded field report as you enter and rises behind the public desk. "Senior {forename}, welcome back. If you have a moment, this needs your attention."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"What happened?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          pose: 'examining',
          text: 'Shen Ruoyun opens the report on the desk between you. "A <name>Twisted Fallen Star</name> in the Northern Wastes has persisted far longer than expected. Only a few fragments remain, but the star has not disappeared."',
        },
        {
          kind: 'speech',
          character: observerReceptionist.name,
          text: '"The Observers at the Research Camp will take you to the site. We would like you to determine why the star remains. Will you go?"',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"I\'ll investigate it."',
              children: [],
            },
          ],
        },
        {
          kind: 'quest',
          quest: theStarThatRemained.name,
        },
      ],
    },
  },
};
