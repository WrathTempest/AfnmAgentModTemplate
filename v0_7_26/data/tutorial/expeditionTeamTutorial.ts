import { tutorialContexts } from './tutorialContexts';
import { Tutorial } from '../../types';
import {
  enterExpeditionButton,
  exitTeamDialog,
  expeditionCost,
  joinGroup,
  joinSolo,
  lootSharePercent,
  soloCost,
  teamBoons,
} from './tutorialIds';

export const expeditionTeamTutorial: Tutorial = {
  name: 'expeditionTeamTutorial',
  autoStart: true,
  contexts: [
    tutorialContexts.expeditionTeams,
    tutorialContexts.expeditionTeam,
    tutorialContexts.expeditionSolo,
  ],
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'This is the expedition team selector. Here you will review the available teams for delving into an expedition. Alternatively, you can choose to enter alone. Additionally, expeditions will take a sizable amount of time, so without a strong enough relationship a traveling companion will return to their own activities if you choose to head in. Those who have grown closer to you may instead join the expedition team directly, lending you their expertise.',
    },
    {
      kind: 'click',
      elementId: joinGroup,
    },
    {
      kind: 'describe',
      elementId: lootSharePercent,
      description: `Entering an expedition comes with the chance at finding varied rewards within. This number indicates how much of the rewards will be yours in the event the expedition succeeds.`,
    },
    {
      kind: 'describe',
      elementId: expeditionCost,
      description: `Each expedition has a cost to activate a team's entrance formation. This number represents your portion of the cost to enter.`,
    },
    {
      kind: 'describe',
      elementId: teamBoons,
      description: `These are the bonuses provided by the selected team members. Each member will provide both a combat assist buff, as well as fulfilling a role within the expedition.`,
    },
    {
      kind: 'describe',
      elementId: enterExpeditionButton,
      description: `This button will confirm your selection and you will enter the expedition with the team displayed.`,
    },
    {
      kind: 'wait',
      elementId: exitTeamDialog,
      description: `Hover over each member to view their benefits and roles. When you have familiarized yourself close the dialog to continue.`,
    },
    {
      kind: 'click',
      elementId: joinSolo,
    },
    {
      kind: 'describe',
      elementId: soloCost,
      description: `Unlike with a team, entering an expedition solo requires you to foot the cost on your own. The benefit of entering alone is that you have sole ownership of all rewards reaped. But do keep in mind, you will miss out on combat buffs, as well as the benefits a team member's role would have provided.`,
    },
  ],
};
