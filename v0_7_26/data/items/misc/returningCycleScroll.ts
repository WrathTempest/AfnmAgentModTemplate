import { MiscItem } from '../../../types/item';
import {
  returningCycleQuestStarted,
  returningCycleUnlocked,
} from '../../flags/coreFormationVaultFlags';
import { returningCycleQuest } from '../../quests/harmonies/returningCycleQuest';
import scrollIcon from '../../../assets/item/misc/returningCycleTreatiseIcon.png';

export const returningCycleScroll: MiscItem = {
  kind: 'misc',
  name: 'Returning Cycle Treatise',
  icon: scrollIcon,
  description:
    "Thin copper leaves are bound between blackwood covers. Te Jinshu's three-stroke arsenal seal is stamped into the first leaf, while cramped notes in a second hand crowd the official diagrams. Ten measure marks feed a storage channel before a stabilize glyph returns the flow through five fine precision channels. The final practice leaf is dark with soot and bears Forgelord's mark along one edge. Its last instruction calls for a sublime craft.",
  realm: 'coreFormation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Study the copper leaves',
      condition: `${returningCycleQuestStarted} == 0 && ${returningCycleUnlocked} == 0`,
      event: [
        {
          kind: 'text',
          text: 'You spread the copper leaves across a table. The formal diagrams describe a field-forge reservoir, but the cramped additions redirect the spent qi from each crafting action through a storage channel. Every tenth measure forms a charge. Fine bleed channels show the cost of holding it, and a broad return channel opens through a stabilize glyph.',
        },
        {
          kind: 'text',
          text: "The notes end beside a field-forge tally and a line of heat-darkened writing too faint to read. Te Jinshu's seal can identify the original order, and the Forge Spirit on First Mountain may recognise the hand that altered it. Forgelord's mark on the practice leaf gives you another reason to ask.",
        },
        { kind: 'quest', quest: returningCycleQuest.name },
        { kind: 'flag', flag: returningCycleQuestStarted, value: '1', global: true },
      ],
    },
  ],
};
