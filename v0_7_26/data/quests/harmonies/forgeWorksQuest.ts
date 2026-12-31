import { Quest } from '../../../types/quest';
import { wastelandWorkshopName } from '../../locations/locationNames';
import { sublimeTutorialForgeRecipe } from '../../items/recipes/misc/sublimeTutorialRecipes';
import { forgeWorksCompleted } from '../pathOfSublimeCrafting';

export const forgeWorksQuestGiven = 'forgeWorksQuestGiven';

export const forgeWorksQuest: Quest = {
  name: 'Harmony of the Forge',
  description:
    'The great forge in the Wasteland Workshop was apparently where Forge Lord researched the arts of Harmony. Investigate it and learn its secrets.',
  category: 'side',
  steps: [
    // 1. Lore
    {
      kind: 'event',
      hint: 'Investigate the Wasteland Workshop.',
      event: {
        location: wastelandWorkshopName,
        steps: [
          // go to the heart of the workshop
          {
            kind: 'text',
            text: 'Steeling yourself, you push open the creaking doors of the workshop and step into the gloom inside.',
          },
          {
            kind: 'text',
            text: 'The air inside is thick with dust and the lingering scent of ancient qi. Shafts of light pierce through gaps in the ceiling, illuminating swirling motes and casting long shadows across the floor. You find yourself in a vast hall, lined with workbenches and strange, twisted contraptions. At the center stands a colossal forge, its fires long extinguished but still radiating an otherworldly warmth.',
          },
          {
            kind: 'text',
            text: 'You cautiously approach the massive central forge. Its size is intimidating, clearly meant for crafting items of immense power. The metal is cold to the touch, but you can feel a faint vibration, as if some energy still lingers within.',
          },

          // find inscriptions
          {
            kind: 'text',
            text: 'Following it around, you find a surface caked with dust and sand. Brushing it away, you find a series of inscriptions beneath. They detail a crafting sequence, evidently designed to be combined with the great cauldron. Bit by bit, you piece it together.',
          },

          // read the art of forge
          {
            kind: 'text',
            text: 'The crafting style is unique. A dance of heat and action, the living flame at its core the focal point of the whole craft. Everything is focused on keeping it properly fed, as without this it will sputter out and die, or rage out of control.',
          },
          {
            kind: 'text',
            text: 'It seems <itm>Fusion</itm> actions are the bellows that stoke the flame, each one building the heat. All other action consume that heat to perform their work. It is in that balance that creation thrives.',
          },
          {
            kind: 'text',
            text: 'The cauldron appears to be ready for you to practise this art, if you desire.',
          },
        ],
      },
    },
    // 2. Practice craft
    {
      kind: 'event',
      hint: 'Craft a sublime item using the Forge Works harmony.',
      completionCondition: forgeWorksCompleted,
      event: {
        location: wastelandWorkshopName,
        steps: [
          {
            kind: 'text',
            text: 'Placing your hands on the cauldron, you begin to craft using the patterns shown to you.',
          },
          {
            kind: 'crafting',
            recipe: sublimeTutorialForgeRecipe.name,
            basicCraftSkill: 0,
            perfectCraftSkill: 0,
            sublimeCraftSkill: 7,
            forceSublimeCrafting: true,
            sublime: [
              {
                kind: 'text',
                text: 'With masterful control, the flame dances to your tune.',
              },
              {
                kind: 'flag',
                flag: forgeWorksCompleted,
                value: '1',
                global: true,
              },
              {
                kind: 'craftSkill',
                amount: '9',
                realm: 'soulAscension',
                realmProgress: 'Late',
              },
              {
                kind: 'text',
                text: 'You learn the <gold>Forge Works</gold> harmony.',
              },
            ],
            perfect: [
              {
                kind: 'text',
                text: 'The flame gutters and dies. It seems you have not yet mastered the art of the forge.',
              },
            ],
            basic: [
              {
                kind: 'text',
                text: 'The flame gutters and dies. It seems you have not yet mastered the art of the forge.',
              },
            ],
            failed: [
              {
                kind: 'text',
                text: 'The flame gutters and dies. It seems you have not yet mastered the art of the forge.',
              },
            ],
          },
        ],
      },
    },
  ],
  rewards: [],
};
