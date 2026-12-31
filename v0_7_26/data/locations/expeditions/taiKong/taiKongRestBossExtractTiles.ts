import { BossTile, ExtractTile, RestTile } from '../../../../types/expedition';
import extractIcon from '../../../../assets/expedition/spatialPassage.png';
import caveAbodeIcon from '../../../../assets/expedition/caveAbode.png';
import sanctuaryIcon from '../../../../assets/expedition/hiddenSanctuary.png';
import eliteIcon from '../../../../assets/expedition/rampagingElite.png';
import {
  caveAbodeName,
  hiddenSanctuaryName,
  rampagingEliteName,
  spatialPassageName,
} from './taiKongLocations/taiKongLocationNames';

import spatialBG from '../../../../assets/expedition/backgrounds/spatialPassageBG.png';
import caveAbodeBG from '../../../../assets/expedition/backgrounds/caveAbodeBG.png';
import hiddenSanctuaryBG from '../../../../assets/expedition/backgrounds/hiddenSanctuaryBG.png';
import rampagingEliteBG from '../../../../assets/expedition/backgrounds/rampagingEliteBG.png';
import { inscriptionMasteryGem } from '../../../items/pillarShards/pc/absorbers/expedition/inscriptionMasteryGem';
import { spiritCoreMap } from '../../../items/material/spiritCore';

export const taiKongExtractTile: ExtractTile = {
  kind: 'extract',
  extractCount: 3,
  name: spatialPassageName,
  icon: extractIcon,
  bg: spatialBG,
  description:
    'A decrepit formation that once pierced space itself. With partial repairs, the surviving channels may be salvaged for reuse.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You search through the region and find it to be relatively tame compared to what you've experienced. Throughout the area, besides some small scuffles, you were left unimpeded.`,
    },
    {
      kind: 'text',
      text: `With the region cleared, you've returned to the only remaining structure you found. Standing before you is what once was a bespoke building, made with materials that amplify and stabilize formations housed within.`,
    },
    {
      kind: 'text',
      text: `As you enter you are disappointed to find that much like everywhere else, this location didn't go untouched. The formation is in total disarray and only after concentrated tracing can you deduce this was once a spatial centric formation. Perhaps it was once used to enter sub worlds, or travel massive distances.`,
    },
    {
      kind: 'text',
      text: `After some final analysis, it is clear that restoring its original purpose would be impossible. Still, the surviving channels and nodes are stable enough to host a smaller working. The damaged glyphs could never carry anything far, but the formation can still fold space back onto itself, folding a copy back along each item's path while leaving the original untouched beside it.`,
    },
    {
      kind: 'text',
      text: `It won't be much, but you quickly get to work. You clear the channels, repair the fractures, and recarve the glyphs in each node. After weeks of progress, the repurposed formation hums, holding the space around any item placed within it ready to be folded back into a second.`,
    },
  ],
};

export const caveAbode: RestTile = {
  kind: 'rest',
  baseRestore: 40,
  name: caveAbodeName,
  icon: caveAbodeIcon,
  bg: caveAbodeBG,
  description:
    'An abandonded cave abode, empty of any belongings or items, the carved formations still remain somewhat preserved.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `Your travels find you within a well hidden cave abode. While time spares nothing, due to the sealed entrance, the interior formations have maintained enough form and function for you to recognize their purpose.`,
    },
    {
      kind: 'text',
      text: `The condition is truly atrocious, but with some minor cleaning and some touch ups to the glyphs, this abode can be sealed and utilized for recovery. The formations will certainly crumble after use however.`,
    },
  ],
};

export const hiddenSanctuary: RestTile = {
  kind: 'rest',
  baseRestore: 30,
  name: hiddenSanctuaryName,
  icon: sanctuaryIcon,
  bg: hiddenSanctuaryBG,
  description:
    'A secluded and remote sanctuary. Hidden away skillfully from any potential passerby, this sanctuary will work perfectly to rest for a while.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `Your search of the region almost nets you nothing but right as your patience is running out, you stumble upon an extraordinarily well hidden alcove. Unnaturally densely packed trees block access to the interior, aside from a singular point between some roots.`,
    },
    {
      kind: 'text',
      text: `You crouch down and jam yourself through the opening and find yourself in a serene, nearly untouched grove. The wall of trees and canopy of leaves keep the entire area shaded, isolated, and nearly completely silent. This would be the perfect area to rest temporarily.`,
    },
  ],
};

export const meanBossTile: BossTile = {
  kind: 'boss',
  name: rampagingEliteName,
  icon: eliteIcon,
  bg: rampagingEliteBG,
  description: 'The life within this region has all but vanished save for one unstable creature.',
  rarity: 'incandescent',
  modifier: 1.2,
  intro: [
    {
      kind: 'text',
      text: `You carefully monitor the beast, watching as it's unending insanity and energy continues driving it's fury higher and higher. Everywhere it walks it scorches the earth and rends it asunder.`,
    },
    {
      kind: 'text',
      text: `As the time begins to wear on you, it is clear it's stamina is bottomless and it will continue endlessly. Recognizing no simple opening will appear, you begin to circulate your qi and prepare your essentials before heading forth for battle.`,
    },
  ],
  items: [
    {
      item: { name: spiritCoreMap.pillarCreation.name },
      count: 1,
    },
    {
      item: { name: inscriptionMasteryGem.name },
      count: 1,
    },
  ],
};

export const taiKongTweakedTiles = [taiKongExtractTile, caveAbode, hiddenSanctuary, meanBossTile];
