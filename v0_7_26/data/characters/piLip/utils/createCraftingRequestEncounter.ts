import { CharacterEncounter } from '../../../../types/character';
import { RecipeItem } from '../../../../types/item';
import { settlementNames } from '../../../locations/locationNames';
import { piLipAidFlag, piLipName } from '../piLipFlags';
import { doNotDisturbOn } from './goAwayInteractionSteps';
import { getCraftSkillCap } from '../../../../util/getCraftSkillCap';
import { realms } from '../../../../types/realm';
import { tr } from '../../../../util/translation';
import { applyRecipeIngredientsHook } from '../../../../util/deriveRecipeDifficulty';
import { itemFlag } from '../../../../util/flag';
import { pathOfSublimeCraftingComplete } from '../../../quests/pathOfSublimeCrafting';

export const createCraftingRequestEncounter = (
  recipe: RecipeItem,
  encounterId: string = `crafting_${itemFlag(recipe.name)}`,
): CharacterEncounter => {
  // Apply onModifyRecipeIngredients hook to allow mods to modify recipe ingredients
  const modifiedRecipe = applyRecipeIngredientsHook(recipe, {});

  // Calculate the craft skill cap for this recipe
  const realm = modifiedRecipe.realm === 'any' ? 'bodyForging' : modifiedRecipe.realm;
  const recipeCap = getCraftSkillCap(realm, modifiedRecipe.realmProgress);
  const days = Math.max(1, realms.indexOf(realm));
  const sublimeUnlockCondition = recipe.sublimeItem
    ? ` && ${pathOfSublimeCraftingComplete} == 1`
    : '';

  return {
    id: encounterId,
    condition: `piLipDoNotDisturb == 0 && (month - lastCraftingRequestMonth) >= 2${sublimeUnlockCondition}`,
    weight: (flags) => {
      const craftskill = flags['craftskill'] ?? 0;
      const recipeLearned = flags['recipe_' + itemFlag(recipe.name)] ?? 0;
      if (craftskill < recipeCap) return 10;
      if (recipeLearned === 0) return 5;
      return 1;
    },
    event: [
      {
        kind: 'flag',
        flag: 'lastCraftingRequestMonth',
        value: 'month',
        global: true,
      },
      {
        kind: 'text',
        text: `A familiar voice calls out to you as you are walking. You turn to find ${piLipName} heading towards you, smiling and giving you a wave.`,
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: tr(
          '"Hey there, {forename}. Have you got a moment? I\'ve been trying to study how qi flows when crafting a {recipeName}, and I need someone competent to do it whilst I observe. I could think of no one more expert than you, if you have the time?"',
          { recipeName: recipe.name },
        ),
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'm sorry, I don't have time"`,
            recapMetric: 'piLipRequestsDeclined',
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'shrugging',
                text: `"Oh, that's a shame. Maybe next time."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          doNotDisturbOn(),
          {
            text: tr('"Of course" ({days} [[{days} | 1 : day | days]])', { days }),
            recapMetric: 'piLipRequestsAccepted',
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"Oh thank you! It would be a massive help. Let's head over to the Furnace Pagoda. I'll provide the recipe and ingredients, so don't worry about that."`,
              },
              { kind: 'passTime', days: String(days) },
            ],
          },
        ],
      },
      {
        kind: 'craftingTeamUp',
        character: piLipName,
      },
      {
        kind: 'crafting',
        recipe: recipe.name,
        basicCraftSkill: 1,
        perfectCraftSkill: 2,
        sublimeCraftSkill: 4,
        sublime: [
          {
            kind: 'approval',
            character: piLipName,
            amount: '2',
          },
          {
            kind: 'addRecipe',
            recipe: recipe.name,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'offering',
            text: `"Oh wow, a truly sublime result! You really are a masterful crafter. Here, I was saving these materials for another attempt, but you may as well have them now."`,
          },
          {
            kind: 'addMultipleItem',
            items: modifiedRecipe.ingredients.map((e) => ({
              item: { name: e.item.name },
              amount: '' + e.quantity,
            })),
          },
          {
            kind: 'flag',
            flag: piLipAidFlag,
            value: `${piLipAidFlag} + 2`,
            global: true,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"Thank you again, {forename}. I know I can always count on you."`,
          },
        ],
        perfect: [
          {
            kind: 'approval',
            character: piLipName,
            amount: '1',
          },
          {
            kind: 'addRecipe',
            recipe: recipe.name,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'offering',
            text: `"Oh wow, a perfect result! You really are a masterful crafter. Here, I was saving these materials for another attempt, but you may as well have them now."`,
          },
          {
            kind: 'addMultipleItem',
            items: modifiedRecipe.ingredients.map((e) => ({
              item: { name: e.item.name },
              amount: '' + e.quantity,
            })),
          },
          {
            kind: 'flag',
            flag: piLipAidFlag,
            value: `${piLipAidFlag} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"Thank you again, {forename}. I know I can always count on you."`,
          },
        ],
        basic: [
          {
            kind: 'approval',
            character: piLipName,
            amount: '1',
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"Fantastically done! Watching you has given me some insights into the qi flows, and I can't wait to see if they match elsewhere too."`,
          },
          {
            kind: 'flag',
            flag: piLipAidFlag,
            value: `${piLipAidFlag} + 1`,
            global: true,
          },
          {
            kind: 'speech',
            character: piLipName,
            pose: 'smiling',
            text: `"Thank you again, {forename}. I know I can always count on you."`,
          },
        ],
        failed: [
          {
            kind: 'speech',
            character: piLipName,
            pose: 'serious',
            text: `"Oh, that's a shame. Well, don't be too downhearted, crafting is a difficult art after all."`,
          },
        ],
      },
    ],
    cooldown: { min: 12, max: 24 },
    locations: settlementNames,
  };
};
