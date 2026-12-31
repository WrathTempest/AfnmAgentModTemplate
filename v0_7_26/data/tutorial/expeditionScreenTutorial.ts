import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';
import {
  ambushDescription,
  closeSelectedTile,
  expeditionExploreButton,
  expeditionTileDescription,
  foundItemsBox,
  instabilityBarPercent,
  unseenExpeditionNode,
} from './tutorialIds';

export const expeditionScreenTutorial: Tutorial = {
  name: 'expeditionScreenTutorial',
  autoStart: true,
  contexts: [tutorialContexts.expedition, tutorialContexts.expeditionTile],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        "Welcome to your first expedition. You've activated an archaic portal to enter a collapsed world filled with lost life and treasures that can't be found anywhere else.",
    },
    {
      kind: 'general',
      description:
        "It is impossible to safely store items here, so you'll need to take care of them as you explore and find yourself an exit. You will be extracted safely if you are at risk of dying, but you will lose all your items if that occurs!",
    },
    {
      kind: 'describe',
      elementId: foundItemsBox,
      description: `This area houses your recovered items. As you explore within an expedition you will inevitably find rewards you wish to take out with  you. When you find some, they will populate here.`,
    },
    {
      kind: 'describe',
      elementId: instabilityBarPercent,
      description: `This is the region's "Instability". Your intrusion has set off a chain of events that will make this region increasingly dangerous. Empowering enemies, increasing chances of ambush, and affecting the lasting impact buffs and debuffs you acquire here have on you as time goes on.`,
    },
    {
      kind: 'describe',
      elementId: instabilityBarPercent,
      description: `This number caps at 100%. Reference this when making choices about crossing through tainted lands, combating enemies, or unveiling treasure. Taking on enemies while it is low is easier, but it may come at the cost of having to be contaminated for longer if you cross adverse regions later.`,
    },
    {
      kind: 'general',
      description: `This is your map for this expedition. With each entrance you will arrive in a new and unfamiliar area. You will travel around this region to explore points of interest, combat beasts, and collect treasures. Your ultimate goal is to find an exit array that has survived and activate it, allowing you to exit with all the items you've recovered.`,
    },
    {
      kind: 'click',
      elementId: unseenExpeditionNode,
    },
    {
      kind: 'describe',
      elementId: expeditionTileDescription,
      description: `This is your basic understanding of an area prior to an in depth exploration. It may reveal information about what you can expect upon deciding to fully explore the area.`,
    },
    {
      kind: 'describe',
      elementId: ambushDescription,
      description: `This is the chance you get ambushed while traveling to, and investigating, this area. If you have a team with members specializing in scouting, this description will also give you updated chances based on their skill level.`,
    },
    {
      kind: 'describe',
      elementId: expeditionExploreButton,
      description: `Clicking here will confirm your choice and you will commence the travel and time commitment depicted.`,
    },
    {
      kind: 'click',
      elementId: closeSelectedTile,
    },
    {
      kind: 'general',
      description: `Now set forth and explore! Find ancient treasures and locate an exit array to leave in glory and riches!`,
    },
  ],
};
