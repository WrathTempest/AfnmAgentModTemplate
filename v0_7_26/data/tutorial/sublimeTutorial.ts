import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types/tutorial';
import { completionBar, harmonyBar, harmonyUI, perfectionBar } from './tutorialIds';

export const sublimeTutorial: Tutorial = {
  name: 'sublimeTutorial',
  autoStart: true,
  contexts: [tutorialContexts.sublimeCrafting],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'You have now learned enough about crafting to push recipes beyond their normal limits.',
    },
    {
      kind: 'general',
      description:
        'You can now take the completion and perfection of the recipe above 100%, with varying benefits to each.',
    },
    {
      kind: 'describe',
      elementId: completionBar,
      description:
        'Increasing completion beyond 100% will return 10% of the materials per 100% beyond the max, and also provide a 10% perfection boost per 100% beyond the max.',
    },
    {
      kind: 'describe',
      elementId: perfectionBar,
      description:
        'Increasing perfection beyond 100% will improve the final item quality or quantity. Equipment items will improve in quality, improving their stats by 5% per quality tier. Pills, materials, and other items with stacks will increase the number of stacks produced.',
    },
    {
      kind: 'general',
      description:
        'Additionally, some recipes can produce a sublime tier of result. This will happen if both the completion and perfection of the recipe are at least 200%.',
    },
    {
      kind: 'general',
      description:
        'To aid you with this, you can now view and control the Harmony of the recipe. Harmony affects how beneficial the recipe conditions are. Increase Harmony to the maximum to allow more positive conditions to appear.',
    },
    {
      kind: 'describe',
      elementId: harmonyBar,
      description:
        'You can see your current Harmony here. Each recipe type has a different method for increasing and managing your Harmony.',
    },
    {
      kind: 'describe',
      elementId: harmonyUI,
      description:
        'You can see the current Harmony requirements and effects here. You can gain powerful buffs for working to improve Harmony, so ensure you check the requirements of the recipe you are producing.',
    },
    {
      kind: 'general',
      description:
        'It is through managing Harmony that you can produce the most powerful items in the realm. Ensure you always check the Harmony requirements of the recipe you are working on, and work to improve it as much as possible.',
    },
    {
      kind: 'general',
      description:
        'Push yourself beyond your limits, produce truly wondrous items, and show the world your sublime creations!',
    },
  ],
};
