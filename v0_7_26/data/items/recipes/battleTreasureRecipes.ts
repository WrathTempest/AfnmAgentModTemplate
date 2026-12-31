import type { RecipeItem } from '../../../types/item';
import { marchingFistDrumRecipes } from '../battleTreasures/marchingFistDrum';
import { stormsteelRackRecipes } from '../battleTreasures/stormsteelRack';
import { jadeSeedJarRecipes } from '../battleTreasures/jadeSeedJar';
import { copperStormVaneRecipes } from '../battleTreasures/copperStormVane';
import { turningSunDialRecipes } from '../battleTreasures/turningSunDial';
import { coagulatingCupRecipes } from '../battleTreasures/coagulatingCup';
import { wardStakesRecipes } from '../battleTreasures/wardStakes';
import { purifyingCenserRecipes } from '../battleTreasures/purifyingCenser';
import { barrierSiphonSealRecipes } from '../battleTreasures/barrierSiphonSeal';
import { returningPulseLanternRecipes } from '../battleTreasures/returningPulseLantern';
import { impactCatcherJarRecipes } from '../battleTreasures/impactCatcherJar';
import { retreatingCraneFigurineRecipes } from '../battleTreasures/retreatingCraneFigurine';
import { purgingNeedleCaseRecipes } from '../battleTreasures/purgingNeedleCase';
import { concordanceLensRecipes } from '../battleTreasures/concordanceLens';
export const battleTreasureRecipes: RecipeItem[] = [
  ...marchingFistDrumRecipes,
  ...stormsteelRackRecipes,
  ...jadeSeedJarRecipes,
  ...copperStormVaneRecipes,
  ...turningSunDialRecipes,
  ...coagulatingCupRecipes,
  ...wardStakesRecipes,
  ...purifyingCenserRecipes,
  ...barrierSiphonSealRecipes,
  ...returningPulseLanternRecipes,
  ...impactCatcherJarRecipes,
  ...retreatingCraneFigurineRecipes,
  ...purgingNeedleCaseRecipes,
  ...concordanceLensRecipes,
];
