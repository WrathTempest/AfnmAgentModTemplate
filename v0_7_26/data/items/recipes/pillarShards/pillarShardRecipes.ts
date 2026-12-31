import { enhanceLeftRecipe } from './enhanceLeftRecipe';
import { enhanceRightRecipe } from './enhanceRightRecipe';
import { fenliFrontRecipe } from './fenliFrontRecipe';
import { fenliLeftRecipe } from './fenliLeftRecipe';
import { fenliRightRecipe } from './fenliRightRecipe';
import { lifeFoundationRecipe } from './lifeFoundationRecipe';
import { mergeAverageOpposingRecipe } from './mergeAverageOpposingRecipe';
import { mergeAverageRecipe } from './mergeAverageRecipe';
import { RonghuiRecipe } from './ronghuiRecipe';
import { zhongLeftRecipe } from './zhongLeftRecipe';
import { zhongRightRecipe } from './zhongRightRecipe';

export const pillarShardRecipes = [
  enhanceLeftRecipe,
  enhanceRightRecipe,
  fenliFrontRecipe,
  fenliLeftRecipe,
  fenliRightRecipe,
  mergeAverageOpposingRecipe,
  mergeAverageRecipe,
  zhongLeftRecipe,
  zhongRightRecipe,
  lifeFoundationRecipe,
  RonghuiRecipe,
];
