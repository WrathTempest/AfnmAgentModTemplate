import { purifyingCenserRecipes } from '../items/battleTreasures/purifyingCenser';

import { Guild } from '../../types/guild';
import { celadonFlameBrewersName } from '../locations/locationNames';
import { celadonFlameChamber } from '../locations/qiCondensation/celadonFlameBrewers';
import { rank1 } from '../quests/celadonFlameBrewers/tasks/rank1';
import { rank2 } from '../quests/celadonFlameBrewers/tasks/rank2';
import { rank3 } from '../quests/celadonFlameBrewers/tasks/rank3';
import { rank4 } from '../quests/celadonFlameBrewers/tasks/rank4';

import icon from '../../assets/ui/location/buildings/celadon-flame-brewers.png';
import largeIcon from '../../assets/guilds/celadon-flame-brewers-large.png';
import image from '../../assets/guilds/celadonFlameBrewersBg.png';
import { genericAlchemistBoy } from '../characters/genericAlchemistBoy';
import { maoMao } from '../characters/maoMao';
import { kindlingTheFlame } from '../quests/celadonFlameBrewers/promotion/kindlingTheFlame';
import { LocalFireDepartment } from '@mui/icons-material';
import { flameKeeper } from '../characters/flameKeeper';
import { flameToken } from '../items/tokens/flameToken';
import { enchantmentItems, enchantmentToItemName } from '../items/enchantment/enchantments';
import {
  pillRecoveryCauldronEnchantsMap,
  pillRecoveryEnchantsMap,
} from '../enchantment/brewers/pillRecovery';
import { ChoiceStepChoice, realms, realmToName } from '../../types';
import { tr } from '../../util/translation';
import { toxicExpulsion } from '../techniques/none/celadonFlame/rank1/toxicExpulsion';
import { alchemicalBurst } from '../techniques/none/celadonFlame/rank1/alchemicalBurst';
import { refinedDeflection } from '../techniques/none/celadonFlame/rank1/refinedDeflection';
import { toxicFusion } from '../crafting/celadonFlameActions';
import {
  bandedInjectionVestIIIRecipe,
  bandedInjectionVestIVRecipe,
} from '../items/recipes/clothing/bandedInjectionVestRecipe';
import {
  entanglingConcoctionIIIRecipe,
  entanglingConcoctionIVRecipe,
  entanglingConcoctionVRecipe,
  entanglingConcoctionVIRecipe,
} from '../items/recipes/concoction/entanglingConcoction';
import { boostPillIIIRecipes, boostPillIVRecipes } from '../items/recipes/pill/boostPillRecipe';
import { alchemistsRenewal } from '../techniques/none/celadonFlame/rank2/alchemistsRenewal';
import { advancingEnergisationCauldronMap } from '../items/cauldron/advancingEnergisationCauldron';
import { barrierPillRecipeIII, barrierPillRecipeIV } from '../items/recipes/pill/barrierPillRecipe';
import {
  barrierEffectivenessPillRecipeIII,
  barrierEffectivenessPillRecipeIV,
  barrierEffectivenessPillRecipeV,
  barrierEffectivenessPillRecipeVI,
} from '../items/recipes/pill/barrierEffectivenessPillRecipe';
import { volatileCoalescence } from '../techniques/none/celadonFlame/rank3/volatileCoalescence';
import { alchemicalSynthesis } from '../techniques/none/celadonFlame/rank3/alchemicalSynthesis';
import {
  venomousExtraction,
  corrosivePerfection,
  flameEcho,
  elixirRenewal,
} from '../crafting/celadonFlameActions';
import { boostPillVRecipes, boostPillVIRecipes } from '../items/recipes/pill/boostPillRecipe';
import { barrierPillRecipeV, barrierPillRecipeVI } from '../items/recipes/pill/barrierPillRecipe';
import { volatileSynthesisRobesRecipe } from '../items/recipes/clothing/volatileSynthesisRobesRecipe';
import { imbibersTalisman, pillFiendsTalisman } from '../items/talisman/imbibersTalisman';
import { denseToxinPillMap } from '../items/pills/combatPills/denseToxinPill';
import { herbMapByRealm } from '../items/localMaps/localMaps';
import { toxinCleansingPillRecipeVI } from '../items/recipes/pill/toxinCleansingPillRecipe';
import { craftedControlPillRecipeVI } from '../items/recipes/pill/controlPillRecipe';
import { craftedIntensityPillRecipeVI } from '../items/recipes/pill/intensityPillRecipe';
import { insightPillRecipeVI } from '../items/recipes/pill/insightPillRecipe';
import { pulseHealPillRecipeVI } from '../items/recipes/pill/pulseHealPillRecipe';
import { poolPillRecipeVI } from '../items/recipes/pill/poolPillRecipe';
import { celadonMantle } from '../techniques/none/celadonFlame/rank4/celadonMantle';
import { elixirConfluence } from '../techniques/none/celadonFlame/rank4/elixirConfluence';
import { celadonBloom } from '../items/talisman/celadonBloom';
import { celadonFlameCharacter } from '../characters/celadonFlame';
import { theBlazingPillar } from '../quests/celadonFlameBrewers/theBlazingPillar';
import { flickeringCeladonFlame } from '../items/flames/flickeringCeladonFlame';

// Helper function to create flame blessing choices
function createFlameBlessingChoices(): ChoiceStepChoice[] {
  const blessingRealms = realms.filter((_, i) => i >= realms.indexOf('qiCondensation'));

  return blessingRealms
    .map((realm, i): ChoiceStepChoice => {
      const tokenCost = 3 * (i + 1);
      const isPillarCreationOrHigher = realms.indexOf(realm) >= realms.indexOf('pillarCreation');

      const availableEnchantments = enchantmentItems.filter(
        (e) =>
          e.realm === realm &&
          e.targetKind === 'flame' &&
          // Include transcendent only for Pillar Creation realm and above
          (e.rarity !== 'transcendent' || isPillarCreationOrHigher),
      );

      return {
        text: tr(`Seek a ${realmToName[realm]} Blessing`),
        showCondition:
          realm === 'qiCondensation' ? undefined : `max(realm, contentRealmOverride) >= ${realm}`,
        condition: {
          kind: 'item',
          item: {
            name: flameToken.name,
          },
          amount: tokenCost,
        },
        children: [
          {
            kind: 'removeItem',
            item: {
              name: flameToken.name,
            },
            amount: '' + tokenCost,
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'examining',
            text: `You present the flame tokens to the Flame Keeper, who nods in approval. "You have proven your worth to the Celadon Flame Brewers. Approach the flame, and be blessed."`,
          },
          { kind: 'pose', character: flameKeeper.name, pose: 'pointing' },
          {
            kind: 'text',
            text: 'He steps to one side, revealing a small alcove blazing with light. Small slits sit in its walls, revealing the body of a vast conflagration beyond. The celadon flame itself.',
          },
          {
            kind: 'text',
            text: 'As you step into the alcove you sense a presence, an energy, all focused in upon you. For a moment, that is all it does, before an ember of fire suddenly shoots through a slit to alight in your palm.',
          },
          {
            kind: 'dropItem',
            items: availableEnchantments.map((e) => ({
              item: { name: e.name },
              amount: '1',
            })),
            count: '1',
          },
          {
            kind: 'speech',
            character: flameKeeper.name,
            pose: 'smiling',
            text: `"Congratulations. If you wish to seek further blessings, you merely need to prove your worth and earn tokens."`,
          },
          {
            kind: 'exit',
          },
        ],
      };
    })
    .reverse(); // Reverse to show higher realms first
}

export const alchemyGuild: Guild = {
  name: celadonFlameBrewersName,
  description:
    'With a history that dates back to the time of Dong Tiang, the Celadon Flame Brewers are the most respected alchemist organisation in the continent. The eternal celadon fire that the organisation is named after is used to refine the most potent of elixirs, and the members constantly strive to push the boundaries of what is possible to produce with a cauldron to its utmost limits.',
  icon,
  largeIcon,
  image,
  backgroundLocation: celadonFlameBrewersName,
  screenEffect: 'dust',
  ranks: {
    0: '<i>Amateur Brewer</i>',
    1: 'Flame Tender',
    2: 'Solution Master',
    3: 'Essence Refiner',
    4: 'Flame Keeper',
    5: 'Celadon Sage',
  },
  token: flameToken,
  rankShop: {
    1: [
      ...[...purifyingCenserRecipes]
        .filter((recipe) => recipe.realm === 'qiCondensation')
        .map((recipe) => ({ name: recipe.name, stacks: 1, tokenCost: 1 })),
      {
        name: imbibersTalisman.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: toxicExpulsion.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: alchemicalBurst.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: toxicFusion.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: refinedDeflection.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: bandedInjectionVestIIIRecipe.name,
        stacks: 1,
        tokenCost: 1,
      },
      {
        name: entanglingConcoctionIIIRecipe.name,
        stacks: 1,
        tokenCost: 1,
      },
      ...Object.values(boostPillIIIRecipes).map((e) => ({
        name: e.name,
        stacks: 1,
        tokenCost: 1,
      })),
      {
        name: barrierPillRecipeIII.name,
        stacks: 1,
        tokenCost: 1,
      },
      {
        name: barrierEffectivenessPillRecipeIII.name,
        stacks: 1,
        tokenCost: 1,
      },
      {
        name: herbMapByRealm.qiCondensation.name,
        stacks: 5,
        tokenCost: 1,
      },
      {
        name: enchantmentToItemName(pillRecoveryEnchantsMap.qiCondensation.incandescent),
        stacks: 1,
        tokenCost: 4,
      },
      {
        name: enchantmentToItemName(pillRecoveryCauldronEnchantsMap.qiCondensation.incandescent),
        stacks: 1,
        tokenCost: 4,
      },
    ],
    2: [
      ...[...purifyingCenserRecipes]
        .filter((recipe) => recipe.realm === 'coreFormation')
        .map((recipe) => ({ name: recipe.name, stacks: 1, tokenCost: 2 })),
      {
        name: alchemistsRenewal.name,
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: bandedInjectionVestIVRecipe.name,
        stacks: 1,
        tokenCost: 4,
      },
      {
        name: entanglingConcoctionIVRecipe.name,
        stacks: 1,
        tokenCost: 4,
      },
      ...Object.values(boostPillIVRecipes).map((e) => ({
        name: e.name,
        stacks: 1,
        tokenCost: 2,
      })),
      {
        name: advancingEnergisationCauldronMap.coreFormation.name,
        stacks: 1,
        tokenCost: 9,
        hiddenPotential: 4,
      },
      {
        name: barrierPillRecipeIV.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: barrierEffectivenessPillRecipeIV.name,
        stacks: 1,
        tokenCost: 2,
      },
      {
        name: denseToxinPillMap.coreFormation.name,
        stacks: 50,
        tokenCost: 1,
      },
      {
        name: herbMapByRealm.coreFormation.name,
        stacks: 5,
        tokenCost: 3,
      },
      {
        name: enchantmentToItemName(pillRecoveryEnchantsMap.coreFormation.incandescent),
        stacks: 1,
        tokenCost: 9,
      },
      {
        name: enchantmentToItemName(pillRecoveryCauldronEnchantsMap.coreFormation.incandescent),
        stacks: 1,
        tokenCost: 9,
      },
    ],
    3: [
      ...[...purifyingCenserRecipes]
        .filter((recipe) => recipe.realm === 'pillarCreation')
        .map((recipe) => ({ name: recipe.name, stacks: 1, tokenCost: 3 })),
      {
        name: pillFiendsTalisman.name,
        stacks: 1,
        tokenCost: 20,
        hiddenPotential: 5,
      },
      {
        name: volatileCoalescence.name,
        stacks: 1,
        tokenCost: 15,
      },
      {
        name: alchemicalSynthesis.name,
        stacks: 1,
        tokenCost: 15,
      },
      {
        name: venomousExtraction.name,
        stacks: 1,
        tokenCost: 15,
      },
      {
        name: corrosivePerfection.name,
        stacks: 1,
        tokenCost: 15,
      },
      {
        name: entanglingConcoctionVRecipe.name,
        stacks: 1,
        tokenCost: 7,
      },
      ...Object.values(boostPillVRecipes).map((e) => ({
        name: e.name,
        stacks: 1,
        tokenCost: 7,
      })),
      {
        name: advancingEnergisationCauldronMap.pillarCreation.name,
        stacks: 1,
        tokenCost: 20,
        hiddenPotential: 5,
      },
      {
        name: barrierPillRecipeV.name,
        stacks: 1,
        tokenCost: 7,
      },
      {
        name: barrierEffectivenessPillRecipeV.name,
        stacks: 1,
        tokenCost: 7,
      },
      {
        name: volatileSynthesisRobesRecipe.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: herbMapByRealm.pillarCreation.name,
        stacks: 5,
        tokenCost: 10,
      },
      {
        name: enchantmentToItemName(pillRecoveryEnchantsMap.pillarCreation.incandescent),
        stacks: 1,
        tokenCost: 18,
      },
      {
        name: enchantmentToItemName(pillRecoveryCauldronEnchantsMap.pillarCreation.incandescent),
        stacks: 1,
        tokenCost: 18,
      },
    ],
    4: [
      ...[...purifyingCenserRecipes]
        .filter((recipe) => recipe.realm === 'lifeFlourishing')
        .map((recipe) => ({ name: recipe.name, stacks: 1, tokenCost: 6 })),
      {
        name: celadonBloom.name,
        stacks: 1,
        tokenCost: 35,
        hiddenPotential: 7,
      },
      {
        name: celadonMantle.name,
        stacks: 1,
        tokenCost: 25,
      },
      {
        name: elixirConfluence.name,
        stacks: 1,
        tokenCost: 25,
      },
      {
        name: flameEcho.name,
        stacks: 1,
        tokenCost: 25,
      },
      {
        name: elixirRenewal.name,
        stacks: 1,
        tokenCost: 25,
      },
      {
        name: advancingEnergisationCauldronMap.lifeFlourishing.name,
        stacks: 1,
        tokenCost: 30,
        hiddenPotential: 6,
      },
      {
        name: entanglingConcoctionVIRecipe.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: toxinCleansingPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: craftedControlPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: craftedIntensityPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: insightPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: pulseHealPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: poolPillRecipeVI.name,
        stacks: 1,
        tokenCost: 15,
      },
      ...Object.values(boostPillVIRecipes).map((e) => ({
        name: e.name,
        stacks: 1,
        tokenCost: 11,
      })),
      {
        name: barrierPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: barrierEffectivenessPillRecipeVI.name,
        stacks: 1,
        tokenCost: 11,
      },
      {
        name: herbMapByRealm.lifeFlourishing.name,
        stacks: 5,
        tokenCost: 15,
      },
      {
        name: enchantmentToItemName(pillRecoveryEnchantsMap.lifeFlourishing.transcendent),
        stacks: 1,
        tokenCost: 28,
      },
      {
        name: enchantmentToItemName(pillRecoveryCauldronEnchantsMap.lifeFlourishing.transcendent),
        stacks: 1,
        tokenCost: 28,
      },
    ],
  },
  rankQuests: {
    1: [
      ...rank1.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
    2: [
      ...rank2.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
    3: [
      ...rank3.map((e) => ({
        quest: e.name,
        condition: '1',
      })),
    ],
    4: rank4.map(({ quest, condition }) => ({
      quest: quest.name,
      condition,
    })),
  },
  reputationToPromote: {
    0: 0,
    1: 10,
    2: 10,
    3: 10,
    4: 10,
  },
  promotionQuests: {
    0: {
      title: 'Kindling the flame',
      steps: [
        {
          kind: 'text',
          text: 'As you enter the halls of the Celadon Flame Brewers, the acrid and faintly bitter scent of alchemical reagents fills your nostrils. In the distance, muted crackling and bubbling sounds fill the air, intermingled with the occasional sharp detonation of a cauldron discharge.',
        },
        {
          kind: 'text',
          text: 'This place obviously lives and breathes alchemy.',
        },
        {
          kind: 'text',
          text: 'Striding forward, you approach the desk at the end of the corridor. Behind it sits a young man who rises as you approach, a respectful smile on his face. As you stop before the desk, he bows deeply.',
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          pose: 'smiling',
          text: `"Welcome to the Celadon Flame Brewers, esteemed guest. Are you here to place a commission?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Actually, I'm here to join."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          pose: 'stern',
          text: `Immediately, the polite smile fades from the man's face, only to be replaced by something far more genuine. "Well well, in that case welcome to the Celadon Flame Brewers! We're always looking for new talent to join our ranks. I'm sure you'll find your time here to be most rewarding. Now, let me just uh... Where is it..."`,
        },
        {
          kind: 'text',
          text: 'He rifles through a stack of papers, before finally pulling out a small, slightly crumpled sheet. Unfurling it, he runs his fingers down a tight scrawl of words before landing on something that makes him pause.',
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          text: `"Aha! So, to be accepted into the Brewers you need to gain the approval of your potential peers. At the moment, Mao Mao has the honour of conducting this week's interviews. You can find her in that room over there." He points across the hall. "Good luck!"`,
        },
        {
          kind: 'text',
          text: "You follow the directions given to you, and soon find yourself standing before a door with a small sign that reads 'Mao Mao'. You go to knock, but the door swings open to reveal the room beyond.",
        },
        {
          kind: 'text',
          text: "Hunched over a cauldron in its center is a woman, her hair tied back in a tight bun and her eyes focused on the bubbling liquid within. She doesn't look up as you enter, but instead gestures violently as she feeds qi into the alchemy flame flickering beneath the contraption.",
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'hushing',
          text: `"Not a word, not a movement! This is a delicate moment, and if you disrupt it I'll-"`,
        },
        {
          kind: 'text',
          text: 'In that moment, the mixture gives out a puff of fumes. Then, it explodes. You flinch back as the concoction within splatters across the room, Mao Mao flying back with it to land on her back with a groan.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'startled',
          text: `"Agh! I knew something was off about that batch! Now I..." She pauses, then begins to shudder, her heels tip-tapping against the floor. "Oh there we go, theres the toxicity."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Are you alright?"`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smug',
                  text: `"Better than alright." She says, a creepy smile breaking out across her face. "I'm feeling... ahhh. Toxicity is quite intoxicating, don't you think?"`,
                },
              ],
            },
            {
              text: `"Do you need help?"`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smug',
                  text: `"No, no. Just enjoying the feeling running through my veins." She says, a creepy smile breaking out across her face. "Toxicity is quite intoxicating, don't you think?"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"It sure is."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smiling',
                  text: `"A kindred spirit! I knew I liked you the moment you walked in. Now, help me up and you can tell me why you barged into my room."`,
                },
              ],
            },
            {
              text: `"I can't say I agree."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'laughing',
                  text: `"You're missing out! That warm buzz, the feeling of alchemical energies coursing through you, the muddling and fuzzing of the world." She shudders again, then pushes herself to her feet. "Now, help me up and you can tell me why you barged into my room."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I want to join the Celadon Flame Brewers."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smug',
          text: `"And I'm on the interview roster. Got it." She nods. "Well, in my eyes the requirements to join are simple. Prove you have skill, that's all. Oh, and you need an alchemy flame. We are the Celadon <i>Flame</i> Brewers after all."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          text: `"Once you're good to go, we can present you to the Flame Keeper. He's the one who finally decides if you're in or out."`,
        },
        {
          kind: 'quest',
          quest: kindlingTheFlame.name,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"Good luck, and hopefully see you soon."`,
        },
      ],
    },
    1: {
      title: 'The nature of toxicity',
      steps: [
        {
          kind: 'text',
          text: 'As you enter the halls of the Celadon Flame Brewers, the young alchemist behind the desk waves you over. He rises as you approach, a respectful smile on his face. As you stop before the desk, he stands and bows deeply.',
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          pose: 'smiling',
          text: `"I have the honour to say that on the recommendation of your peers you have been promoted to the rank of Solution Master. Thank you for your contributions to the Brewers, and congratulations!"`,
        },
        {
          kind: 'advanceGuildRank',
          guild: celadonFlameBrewersName,
        },
        {
          kind: 'text',
          text: 'Before you can say anything in response, you feel a hand on your shoulder. Turning, you see Mao Mao standing behind you, a smile on her face.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"You've earned that, and I wasn't the only one who thought so. Now come, we must celebrate!" She pulls a flask sloshing with faintly glowing liquid from her robe and shakes it. "I've produced another masterpiece, and you're going to be the first to try it."`,
        },
        {
          kind: 'text',
          text: 'Minutes later you find yourself in one of the many common-use rooms throughout the complex, settled down on a soft chair holding a small glass filled with that glowing liquid. Mao Mao sits across from you, her own glass held in a toast.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"To your skills! Bottoms up!" She says, before throwing the drink back in one go.`,
        },
        {
          kind: 'text',
          text: "You follow suit, and are immediately hit with a wave of warmth and energy. The liquid is sweet, with a faintly bitter aftertaste, and you feel your qi surge in response. It's a heady feeling, and you can't help but smile.",
        },
        {
          kind: 'text',
          text: 'Then the toxicity hits.',
        },
        {
          kind: 'text',
          text: "Your limbs seize, locked into a paralysing rigour that burns through you. Your heart begins to pound, a deafening drumbeat that drowns out the world. Then, through that haze, you hear Mao Mao's voice.",
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'laughing',
          text: `"Oh wow, another resounding success." She says, her voice distant. "A little low on the toxicity though, I think it could use a bit more."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"More!? Are you insane?"`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smug',
                  text: `"Not at all, don't you find it exhilarating? That loss of control, that fuzzing of reality. Like stepping into a painting, or a dream."`,
                },
              ],
            },
            {
              text: `"Yeh, it is a little weak. I can still feel my fingers."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'laughing',
                  text: `"Exactly!" She says with a laugh. "That loss of control, that fuzzing of reality, that's what makes it so good. Like stepping into a painting, or a dream."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'Minutes longer pass as you lie there, the burning of the toxicity slowly fading from your limbs and allowing you to move once more. Then, finally, Mao Mao speaks once again, her voice pensive.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"{forename}, have you ever thought about toxicity? Like, <i>really</i> studied it?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"I've read a little, but not much."`,
              children: [],
            },
            {
              text: `"I've never thought about it."`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"I have. It's fascinating, don't you think? The fact that a refined and distilled qi source, when imbibed by a cultivator, has such a profound impact on their being. Their very essence. Yes, it's found in all manner of intoxicants, but its more than mere herbs or poison."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"It... well, it's hard to describe. When I push the limits of toxicity, I feel more connected to everything, to the qi that flows all around me. It's like I'm standing on the edge of a precipice, looking out over the world and seeing it for what it truly is."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'worried',
          text: `"And there's something broken there, in the firmament maybe, or in Linghe itself. A wrongness, tainting the edges of reality. Tantalisingly out of reach." She lifts the flask, swilling the glowing dregs left within around. "I think I'm close to understanding it, I just need to brew the right elixir and I'm sure the secrets of the heavens will unveil themselves."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"I'll have it complete by the time you surpass me in rank! You'll see, it'll be a masterpiece."`,
        },
      ],
    },
    2: {
      title: 'The Precipice of Understanding',
      steps: [
        {
          kind: 'text',
          text: 'The halls smell wrong. Sharper than usual. Through the corridors, several alchemists hurry past with worried expressions.',
        },
        {
          kind: 'text',
          text: 'The receptionist nearly leaps from his seat when he sees you.',
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          pose: 'worried',
          text: `"{forename}! Thank the ancestors. Mao Mao has been asking for you all morning. She's... she says she's made a breakthrough, but the Flame Keeper wants someone to witness before she goes further."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What kind of breakthrough?"`,
              children: [
                {
                  kind: 'speech',
                  character: genericAlchemistBoy.name,
                  pose: 'worried',
                  text: `"Something about toxicity. She's been working nonstop since you brought back those materials from Shugou Chasm. Laboratory seven, the reinforced one. She's waiting."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'Laboratory seven reeks of burnt metal and something acrid that makes your eyes water. Mao Mao stands at a workbench cluttered with vials, notes scattered everywhere. Three cauldrons simmer around her. She looks up as you enter, and her eyes are fever-bright with excitement.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"{forename}! Perfect. I need you to try something." She's already moving, grabbing two vials from the bench. "I've been working on a theory ever since you brought back those refined souls from the Mechanised Ruins. Something wasn't adding up."`,
        },
        {
          kind: 'text',
          text: 'She thrusts the first vial toward you. The liquid inside glows faintly, pale green and utterly clear.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'examining',
          text: `"This is a standard qi condensation pill. Well, the liquid form. Drink it and tell me what you feel."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Drink the liquid.`,
              children: [],
            },
            {
              text: `"What exactly am I testing?"`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smug',
                  text: `"Just trust me. Drink it, focus on the sensation, then we'll talk."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'You down the vial. Warmth spreads through your meridians, qi cycling through your pathways in familiar patterns. Then comes the familiar bite of toxicity, that bitter edge that makes you want to stop, to wait, to not consume another.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          text: `"Feel that? The toxicity pulling at you, telling you to slow down?" She's watching you intently. "Now try this one."`,
        },
        {
          kind: 'text',
          text: 'The second vial looks identical. Same pale glow, same consistency. But when you drink it, something is different.',
        },
        {
          kind: 'text',
          text: 'The qi hits harder. Cleaner. It floods your pathways with none of the usual resistance, pure power cycling through you with intoxicating ease. No bitter aftertaste. No warning pull. Just... more. You could drink another. You want to drink another.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What did you do to this?"`,
              children: [],
            },
            {
              text: `"This feels wrong."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smiling',
                  text: `"Exactly! That's exactly what I thought!"`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smug',
          text: `"I removed the toxicity. Completely. Not reduced, not mitigated. Gone." She's pacing now, words tumbling out. "It took me weeks to figure out the process. The Mechanised Ruins materials were the key because their spiritual remnants were so rigid, so structured. I could isolate the toxicity pattern and invert it."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'worried',
          text: `"But here's the thing. When I tested it on myself, I consumed five of these in an hour. Five. I never wanted to stop. It felt..." She trails off, then laughs shakily. "It felt like the hunger the old texts describe. The one that drove the demonic sects."`,
        },
        {
          kind: 'text',
          text: 'She moves to the first cauldron. The liquid inside is a deep crimson, almost black at the edges.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"So I started researching. Really digging into the old texts about Dong Tiang, about the era before pills existed. Do you know what cultivation looked like back then?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Blood techniques. Life force as power."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smiling',
                  text: `"Right! And not just any blood techniques. The demonic sects, harvesting souls, consuming other cultivators to fuel their advancement. An addiction to power that nearly destroyed civilization."`,
                },
              ],
            },
            {
              text: `"Dangerous. Unstable."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'worried',
                  text: `"Dangerous doesn't cover it. The demonic sects were harvesting souls, consuming other cultivators to fuel their advancement. An addiction to power that nearly destroyed civilization."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"Dong Tiang broke their stranglehold by inventing alchemy. A way to concentrate power without sacrificing life force. Everyone thinks he just found a better method, a cleaner path." She grins, wild and delighted. "But what if that's not the whole story?"`,
        },
        {
          kind: 'text',
          text: 'She pulls out a scroll, this one genuinely ancient, the characters written in an archaic script you barely recognize.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'examining',
          text: `"Found this in the deep archives. Dong Tiang's own notes on early pill formulation. Listen to this passage." She reads, finger tracing the faded text. "'The hunger must be restrained. Power given freely becomes power demanded. The bitter price preserves the self.'"`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"The bitter price. Toxicity. He's not talking about it like a flaw he couldn't fix. He's talking about it like a deliberate choice."`,
        },
        {
          kind: 'text',
          text: 'She moves to the second cauldron. This one holds something that shifts colors, green to gold to pale blue.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smug',
          text: `"I tested this on myself. Multiple times. Pills with no toxicity create a compulsion. You don't just want more power, you <i>need</i> it. I refined a batch of twenty perfect pills, no toxicity at all, and I consumed eighteen of them in a single night."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'worried',
          text: `"When I finally stopped myself, I realized what I was feeling. It was the same hunger the old texts describe in the demonic cultivators. That endless need for more, more, always more. The toxicity isn't waste. It's a leash."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Toxicity stops us from becoming addicted to power."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'smiling',
                  text: `"Yes! Exactly! Without it, alchemy would just recreate the same trap that the demonic sects fell into. Maybe worse, because pills are so much easier to produce than soul-harvesting."`,
                },
              ],
            },
            {
              text: `"So Dong Tiang made pills deliberately imperfect."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  text: `"Not imperfect. Safer. Without toxicity, alchemy would just recreate the same trap that the demonic sects fell into. Maybe worse, because pills are so much easier to produce than soul-harvesting."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'She moves to the third cauldron. The liquid inside is clear as water, but looking at it makes something in your chest tighten.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"This is where it gets really interesting. I tried to isolate pure toxicity. Extract it completely, see what it actually is." She dips a glass rod in, pulls it out. The coating on it shimmers and vanishes. "It resists observation. Breaks down the moment you try to separate it from qi entirely."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'examining',
          text: `"But I managed to stabilize a sample for a few seconds. Long enough to sense what it was doing. {forename}, toxicity doesn't just limit consumption. It creates a memory. A reminder. Each time you take a pill, the toxicity builds up, and your body remembers. It's telling you: this has a cost."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"Concentrated qi always demands sacrifice. Blood techniques use health directly. The demonic sects used other people's lives. Dong Tiang couldn't remove that principle entirely. It's fundamental to how power works. So instead, he embedded a different kind of cost. One that stops you before you destroy yourself chasing more."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"This is revolutionary."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'worried',
                  text: `"It's also terrifying. Because I can remove toxicity now. And I'm not the only alchemist in the world who could figure this out."`,
                },
              ],
            },
            {
              text: `"This is dangerous knowledge."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'worried',
                  text: `"Very dangerous. I can remove toxicity now. Which means someone else could too. Imagine what demonic sects could do with toxicity-free cultivation pills."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'The door opens. The Flame Keeper stands in the threshold, and for a moment the temperature drops.',
        },
        { kind: 'setMultiCharacter', left: [flameKeeper.name], right: [maoMao.name] },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"You have discovered the First Principle." His voice is quiet, but it fills the room. "Solution Master {forename}, you are here to witness. This knowledge does not leave this chamber."`,
        },
        {
          kind: 'text',
          text: 'Mao Mao actually takes a step back.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'startled',
          text: `"You knew?"`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'thoughtful',
          text: `"The Celadon Flame remembers Dong Tiang's purpose. Toxicity is not a flaw. It is mercy." He moves forward, and the cauldrons' flames dim in his presence. "Every generation, one or two alchemists discover this truth. Each time, we must decide if they can be trusted with it."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"Mao Mao, you stopped consuming the toxicity-free pills. You recognized the danger. That is why I permitted your research to continue."`,
        },
        {
          kind: 'text',
          text: 'He turns to you.',
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'smiling',
          text: `"{forename}, you brought materials that let this discovery happen. You have walked between refinement and consumption, understanding both sides. Few see that balance."`,
        },
        {
          kind: 'advanceGuildRank',
          guild: celadonFlameBrewersName,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'smiling',
          text: `"Welcome, Essence Refiner. You now understand what we truly guard here. Not just the flame, but the principle it was built upon. Power must have limits, or it consumes everything."`,
        },
        {
          kind: 'text',
          text: 'He fades back toward the door, then pauses.',
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"The bitter price preserves the self. Remember that."`,
        },
        { kind: 'clearCharacter' },
        {
          kind: 'text',
          text: 'After he leaves, Mao Mao sits down heavily, then starts to laugh.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'laughing',
          text: `"Well." She picks up one of the toxicity-free vials, turning it in the light. "I suppose I should destroy these."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"Probably wise."`,
              children: [],
            },
            {
              text: `"Keep one. For research."`,
              children: [
                {
                  kind: 'speech',
                  character: maoMao.name,
                  pose: 'thoughtful',
                  text: `She considers it, then shakes her head. "No. I remember how they felt. That's enough."`,
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: 'She smashes the vials one by one against the stone floor. The liquid hisses and evaporates, leaving nothing behind.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"You know what's funny? Every alchemist complains about toxicity. Spends years trying to minimize it, refine it away. And it turns out we've been fighting against the one thing keeping us sane."`,
        },
        { kind: 'pose', character: maoMao.name, pose: 'smiling' },
        {
          kind: 'text',
          text: 'She wipes her hands on her robe and looks at you with a crooked smile.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"Congratulations on your promotion, Essence Refiner. Try not to think about this too hard when you're taking your next pill."`,
        },
      ],
    },
    3: {
      title: 'The origin of flame',
      steps: [
        {
          kind: 'text',
          text: 'As you enter the halls of the Celadon Flame Brewers, the young alchemist behind the desk waves you over. He rises as you approach, a respectful smile on his face. As you stop before the desk, he stands and bows deeply.',
        },
        {
          kind: 'speech',
          character: genericAlchemistBoy.name,
          pose: 'smiling',
          text: `"Essence Refiner {forename}. You have been summoned by the Flame Keeper. He has requested your presence before the flame at your earliest convenience." He pauses, eyes going to your side. "And you too, Essence Refiner Mao. You are both to be present for this."`,
        },
        {
          kind: 'text',
          text: 'Before you can say anything in response, you feel a hand on your shoulder. Turning, you see Mao Mao standing behind you, a smile on her face.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"Looks like we are both moving up." She says, a wide smile on her face. "I wonder what the Flame Keeper has in store for us. Come, let's go."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'pointing',
          text: `She leads you through the halls, chattering away to you all the while. "I hear you've really been showing your mastery of alchemy, the flame, and all the crafting arts. Getting almost as famous as me!" Her voice drops to a whisper. "Though, I've had to tone back my own... investigations. The whole toxicity thing has made me wary continuing down that path. I don't want to be the one to accidentally destroy the world."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'smiling',
          text: `"But anyway, enough of the dull stuff. Here we are. Ready?" She says, then before you can speak pushes open the door and steps inside.`,
        },
        {
          kind: 'text',
          text: 'Immediately, a blaze of pale blue-green light spills out from within, alongside the roaring of a fire that sounds like a living thing. You follow her into the room, coming face to face with the hooded, wizened old figure of the Flame Keeper.',
        },
        {
          kind: 'setMultiCharacter',
          left: [maoMao.name],
          right: [flameKeeper.name],
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"Good. You are both here. Come." He says, before turning and leading you around to a small curving corridor. You squeeze within, following his robed form.`,
        },
        { kind: 'location', location: celadonFlameChamber.name },
        {
          kind: 'text',
          text: 'Then, you are out. The corridor opens to a chamber, one wall entirely missing. Through the grand opening you can see the full majesty of the Celadon Flame, blazing and blinding and roaring with power. From this vantage you can finally see its size. It is enormous, taller than even the greatest pagodas of the city around you. In fact, the light beneath is so brilliant that you cannot even see how far it falls.',
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'startled',
          text: `"Wow." Mao Mao sighs, her eyes wide. "It's..."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"You have both proven yourselves trustworthy with great secrets. You have proven your dedication to the Brewers. You have proven your value to the flame. And... I grow old. New flame keepers are needed, to continue our legacy." He pauses, then gestures to the flame. "You have earned the right."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'startled',
          text: `"You mean..." She trails off, looking at you with wide eyes. "We would be honoured, wouldn't we {forename}?"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"We would"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'pointing',
          text: `He nods, then gestures to the flame. "Good. Then listen, for you should know our history."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"The flame. It is the core of our organisation. The reason for our existence. Reach out your hands. Touch it. You are both strong enough to resist its burn."`,
        },
        {
          kind: 'text',
          text: 'You share a look with Mao Mao, before reaching out a hand into the empty space of the cavernous flame chamber. Flickers of flame lick up, wafts of intense heat prickling sweat over your skin. But the keeper is right, your body resists the burn.',
        },
        {
          kind: 'text',
          text: 'You hold your hand out for a long moment, feeling nothing but heat and power. Then, it changes. You sense... something more. And then it hammers into you.',
        },
        {
          kind: 'speech',
          character: celadonFlameCharacter.name,
          text: `"ANOTHER... WEAK... CORRODING..." A voice, roaring with the crack of a wildfire, fills your mind. "IT PRESSES IN..."`,
        },
        {
          kind: 'text',
          text: 'A gasp of shock comes from your side as Mao Mao jerks back, her eyes wide. Turning to you, you can see she had the same experience you did.',
        },
        {
          kind: 'setMultiCharacter',
          left: [maoMao.name],
          right: [flameKeeper.name],
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'startled',
          text: `"Yes. You heard it." The old man gasps too, a flicker of jade flame playing over his hand.`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"What was that?"`,
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'thoughtful',
          text: `"The flame lives. It is as simple as that." He pauses, then pulls a small enclosure from his robe. Within it flickers a crafting flame. "As do these."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"The last of our great progenitor's life. True blazing life. The gift Dong Tiang gave to our world."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"Dong Tiang... made crafting flames?"`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'thoughtful',
          text: `The old man nods. "Passing beyond Life Flourishing means making true life of your own. Flames were Dong Tiang's. Living flames to scour the world of impurities, burn it to ash and let new life grow in the wake."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          text: `"But that was eons ago." She turns to look into the blaze, raising a hand and gesturing vaguely. "How is it... It's so strong! How can it be here? Isn't the progenitor gone?"`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"It is true life. Able to exist after its maker has ascended. But you sensed it. It is old." The man barks out a laugh-cough. "Older than even I, and look at me. Maybe once it could have ascended itself, but it is nothing more than a husk now."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'thoughtful',
          text: `"And what about the other flames. How are they related?"`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"All flames are born from Dong Tiang's soul. Whatever he did on ascension, whatever he tried, he seeded the world with fragments of himself. The crafting flames born from those are lifeless husks, controllable sure, but without life of their own. Only the Celadon Flame remains of what he truely made."`,
        },
        {
          kind: 'speech',
          character: maoMao.name,
          pose: 'worried',
          text: `"That's... I don't understand."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"It is simply-"`,
        },
        {
          kind: 'speech',
          character: celadonFlameCharacter.name,
          pose: 'shouting',
          text: `Suddenly the voice roars into your mind once more. "THE PILLAR... IT FAILS... PROTECT..."`,
        },
        {
          kind: 'setMultiCharacter',
          left: [maoMao.name],
          right: [flameKeeper.name],
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'startled',
          text: `All three of you jerk back in unison, though the old man recovers first. "And that is the role of the keepers. The flame has a task. A goal. We- No, you must now help it do that."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'worried',
          text: `"It has grown more restless as of late, and my strength is not what it once was. It is said that Dong Tiang once sealed something away, in the northern wastes. Something related to why the flame remained behind."`,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          text: `"I pass this task now to you, Flame Keeper {forename}, Flame Keeper Mao. Serve the flame. Serve the world."`,
        },
        {
          kind: 'advanceGuildRank',
          guild: celadonFlameBrewersName,
        },
        {
          kind: 'quest',
          quest: theBlazingPillar.name,
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'offering',
          text: `"Here, take a portion of the flame with you. I'm sure it will aid you in your search."`,
        },
        {
          kind: 'addItem',
          item: {
            name: flickeringCeladonFlame.name,
          },
          amount: '1',
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'smiling',
          text: `"Good luck, Flame Keepers."`,
        },
      ],
    },
  },
  interactions: [
    {
      name: 'Seek Flame Blessing',
      icon: LocalFireDepartment,
      requiredRank: 1,
      steps: [
        {
          kind: 'text',
          text: 'As you enter the home of the celadon flame, the hooded form of the Flame Keeper is waiting for you. He nods as you approach, his voice like the crackling of a bonfire.',
        },
        {
          kind: 'speech',
          character: flameKeeper.name,
          pose: 'smiling',
          text: `"You have come to seek a flame blessing? Present your proof of contribution to the brewers."`,
        },
        {
          kind: 'choice',
          choices: [
            ...createFlameBlessingChoices(),
            {
              text: 'Leave',
              children: [
                {
                  kind: 'speech',
                  character: flameKeeper.name,
                  text: `"Earn tokens from commissions and return. The flame will be waiting."`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
