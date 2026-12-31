import { tr } from '../../../util/translation';
import type { RecipeItem } from '../../../types/item';
import type {
  ManifestationAction,
  ManifestationActionResult,
} from './actionTypes';
import { pickFrom, pickLine, realmIndex, rollCritical, rollSuccess } from './shared';

export const craftAction: ManifestationAction = {
  kind: 'craft',
  aspect: 'creativity',
  weight: 1.4,
  precheck: (ctx) => ctx.knownRecipes.length > 0,
  resolve(ctx): ManifestationActionResult | null {
    if (ctx.knownRecipes.length === 0) return null;
    const recipe = pickFrom(ctx.rng, ctx.knownRecipes);
    if (!recipe || recipe.kind !== 'recipe') return null;
    const recipeItem = recipe as RecipeItem;
    const product = recipeItem.baseItem?.name ?? recipeItem.name;
    const ingredient = recipeItem.ingredients?.[0]?.item.name ?? product;
    const success = rollSuccess(ctx, 'creativity', realmIndex(ctx.playerRealm));
    const canSublime = !!recipeItem.sublimeItem;
    const critical = success && canSublime && rollCritical(ctx, 'creativity');
    const vars = { product, ingredient };
    return {
      text: pickLine(ctx,
        critical
          ? [
              tr('Caught the third fold on a held breath and lifted a sublime {product} out of the cauldron, the {ingredient} fully transformed.', vars, 'manifestation-log'),
              tr('Reached a sublime {product} on the first attempt, the {ingredient} holding its lustre through every cut.', vars, 'manifestation-log'),
              tr('Aligned every motion on the {ingredient} to the same low pulse and pulled a sublime {product} into the morning light.', vars, 'manifestation-log'),
              tr('Held a sublime {product} up to the lantern at the end of the work and watched it cast a different colour on every wall.', vars, 'manifestation-log'),
              tr('Worked the {product} with a steady, almost dreaming touch and the result came out sublime, the kind of piece master crafters carry across rooms.', vars, 'manifestation-log'),
            ]
          : success
          ? [
              tr('Laid out ingredients in the order their hands remembered and folded a {product} together by feel alone.', vars, 'manifestation-log'),
              tr('Ruined two {ingredient} on the first pass and got a clean {product} on the third try.', vars, 'manifestation-log'),
              tr('Hummed something soft over the work and lifted a {product} clear of the heat, unblemished.', vars, 'manifestation-log'),
              tr('Stayed up past the lanterns and pulled a finished {product} out of the dawn quiet.', vars, 'manifestation-log'),
              tr('Matched their breath to the simmer of the {ingredient} and brought a {product} out of the cauldron as if it had been waiting.', vars, 'manifestation-log'),
              tr('Caught the moment the {ingredient} turned a hand\'s width before the recipe said and folded a brighter {product} for it.', vars, 'manifestation-log'),
              tr('Worked through a thunderstorm with the door open and a {product} took shape between the booms, sharper than usual.', vars, 'manifestation-log'),
              tr('Burnt their fingers on the first lift and still set down a perfect {product}, blowing on the welt afterward.', vars, 'manifestation-log'),
              tr('Reworked a flaw in the {product} three times with the same {ingredient} and finally got the line they had wanted from the start.', vars, 'manifestation-log'),
              tr('Crafted a {product} so cleanly that a passing apprentice asked them which master had taught them the trick.', vars, 'manifestation-log'),
              tr('Cracked the workshop window open against the heat and folded a {product} together as the cold air did the cooling for them.', vars, 'manifestation-log'),
              tr('Started the {product} at first light and had it cooling on the bench by the time the apprentices arrived to sweep up.', vars, 'manifestation-log'),
              tr('Held the {ingredient} steady through a sleepless second pass and lifted a clean {product} on the third try.', vars, 'manifestation-log'),
              tr('Counted the folds out loud all the way through the {product} and got a result good enough to keep doing it that way.', vars, 'manifestation-log'),
              tr('Worked the {ingredient} with a tool borrowed from the next stall over and the {product} came off the bench clean.', vars, 'manifestation-log'),
              tr('Caught a draft of cold air across the cauldron at the right moment and a {product} firmed up with a bright, clean note to it.', vars, 'manifestation-log'),
              tr('Tested the {ingredient}\'s give with their thumb before the first cut and folded a {product} that held the press of their fingers.', vars, 'manifestation-log'),
              tr('Repaired a chipped knife on the bench, used it to work the {ingredient}, and a fine {product} came off the cooling rack an hour later.', vars, 'manifestation-log'),
              tr('Read the colour of the {ingredient} wrong on the first heat and corrected on the second, walking the {product} back to a clean finish.', vars, 'manifestation-log'),
              tr('Set a finished {product} on the cooling rack beside two earlier failures and decided the third was the one to keep.', vars, 'manifestation-log'),
            ]
          : [
              tr('Mistimed the heat and the {product} cracked clean in two, taking the {ingredient} with it.', vars, 'manifestation-log'),
              tr('Forgot a step halfway into the {product} and watched the {ingredient} blacken in their grip.', vars, 'manifestation-log'),
              tr('Tried the {product} on instinct and ended up with smoke and a scorched {ingredient}.', vars, 'manifestation-log'),
              tr('Laid the {ingredient} too close to the rim and the whole {product} collapsed into itself.', vars, 'manifestation-log'),
              tr('Sneezed at the worst moment and sent the {ingredient} sliding off the bench, ruining the {product} before it had a shape.', vars, 'manifestation-log'),
              tr('Got the order of the folds wrong on the {product} and pulled out a lumpen knot with the {ingredient} buried inside.', vars, 'manifestation-log'),
              tr('Let the qi flare too hot on the {ingredient} and the {product} cooled into something dull and useless.', vars, 'manifestation-log'),
              tr('Put faith in a substitution mid-batch on the {product} and the {ingredient} curdled into a sticky waste.', vars, 'manifestation-log'),
              tr('Bumped the cauldron at the wrong second. The {product} spat across the workshop and the {ingredient} stank for days.', vars, 'manifestation-log'),
              tr('Pulled the {product} too early, found the {ingredient} half-bound, and put the whole batch into the slop bucket.', vars, 'manifestation-log'),
            ],
      ),
      success,
      critical,
      aspect: 'creativity',
    };
  },
};
