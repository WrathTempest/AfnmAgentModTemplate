import { tr } from '../../util/translation';
import { ChoiceStepChoice, EventStep } from '../../types/event';
import { genericOldMan } from '../characters/genericOldMan';
import {
  alchemyCompetitionRecipe,
  alchemyCompetitionRecipeIV,
} from '../items/recipes/misc/alchemyCompetitionRecipe';
import { alchemyCompetitionTrophy } from '../items/trophies/alchemyCompetitionTrophy';
import { sublimeAlchemyCompetitionTrophy } from '../items/trophies/sublimeAlchemyCompetitionTrophy';

/* ---------------------------------------------------------------------------- *
 * The alchemy challenge, run in a tent at every Shen Henda festival.
 *
 * It is a board and a design sheet, not a contest: two tables are set out, the
 * ingredients are weighed for you, and anyone who matches the design carries the
 * trophy out. Nobody is ranked against anybody, so nothing here talks about
 * entrants, rivals or a winner.
 *
 * All six festivals call this. The only thing that differs between them is the
 * flag prefix that holds a player to one attempt a month, so the steps are
 * authored once here rather than copied into six files.
 *
 * Steps are built fresh on every call rather than shared between branches: the
 * event system persists the tree it is walking, so two branches holding the same
 * object would be two branches sharing one piece of save state.
 * ---------------------------------------------------------------------------- */

/** The fee for a board, which pays for the ingredients laid out on it. */
const FEE = 5000;

/** What the tent's flag is called for a given festival. */
export const craftingChallengeFlag = (festivalPrefix: string): string =>
  `${festivalPrefix}_alchemyCompetition`;

/** Leaving the tent, written once because every result ends the same way. */
const leaveTent = (): EventStep => ({
  kind: 'text',
  text: 'You duck back out under the canvas into the noise of the festival, the sweetness of crushed root still sitting at the back of your throat.',
});

const failedSteps = (): EventStep[] => [
  {
    kind: 'text',
    text: 'The mixture goes grey in the pot, then darker, and by the time you lift the dregs out they crumble between your fingers. The old man tips the dish into a bucket under the table and sets a clean one in its place.',
  },
  leaveTent(),
];

/** One board: the fee, the work, and what the old man pays out for the result. */
const boardChoice = (
  festivalPrefix: string,
  label: ChoiceStepChoice['text'],
  craft: EventStep,
): ChoiceStepChoice => ({
  text: label,
  condition: {
    kind: 'money',
    amount: FEE,
  },
  children: [
    {
      kind: 'flag',
      flag: craftingChallengeFlag(festivalPrefix),
      value: 'month',
      global: true,
    },
    {
      kind: 'money',
      amount: `-${FEE}`,
    },
    {
      kind: 'text',
      text: 'The old man takes your stones, weighs a fresh set of ingredients into the dishes at the near table and unpins the design sheet so you can read it flat. The lamp hung over the board is low enough to work under and hot enough to feel on the back of your neck.',
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      pose: 'stern',
      text: `"That is everything you get. One set of ingredients, one sheet." He steps back to the tent pole and folds his arms. "Take as long as you like. I am here all day."`,
    },
    craft,
  ],
});

/**
 * The Qi Condensation board and the Core Formation board, offered together. Both carry the
 * hardest design the festival sets at that realm, and the Core Formation sheet has a second
 * line written under the first that almost nobody reaches.
 */
export const craftingChallengeChoice = (festivalPrefix: string): ChoiceStepChoice => ({
  text: 'Take on the alchemy challenge',
  showCondition: `${craftingChallengeFlag(festivalPrefix)} != month`,
  children: [
    {
      kind: 'text',
      text: 'A long tent stands open along the edge of the festival ground, a painted board over the entrance reading Alchemy Challenge. Two work tables are set out inside under low lamps, their ingredients already weighed into shallow dishes and a design sheet pinned flat at the head of each. The air under the canvas is thick and sweet with crushed root. An old man in a scorched apron looks up from his ledger as you come in.',
    },
    {
      kind: 'speech',
      character: genericOldMan.name,
      text: `"<num>5000</num> for a board. Ingredients come with it." He sets his palm on the nearer design sheet. "Two boards out today, one for Qi Condensation and one for Core Formation. Match the sheet and you carry the trophy out of here. Fall short and I will still pay you for anything worth keeping."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Step back out of the tent',
          children: [
            {
              kind: 'text',
              text: 'You leave the old man to his ledger and push back out through the canvas flap into the crowd.',
            },
          ],
        },
        boardChoice(festivalPrefix, tr('Take the Qi Condensation board'), {
          kind: 'crafting',
          recipe: alchemyCompetitionRecipe.name,
          basicCraftSkill: 1,
          perfectCraftSkill: 3,
          // The board is a one-shot design sheet: the old man has already
          // weighed the ingredients and pinned the sheet, so the player's
          // following-character / party-member buffs must not join the
          // craft. Without this flag `createPlayerCraftingEntity` pushes
          // every active companion's crafting buff into the pot (issue
          // #9128).
          noCompanionBuff: true,
          perfect: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'examining',
              text: `He holds it up beside the sheet and looks between the two of them twice. "Line for line. I have had that board out since the tent went up. You are the first." He reaches under the table for a lacquered box. "Thirty thousand, and this."`,
            },
            {
              kind: 'money',
              amount: '30000',
            },
            {
              kind: 'addItem',
              item: {
                name: alchemyCompetitionTrophy.name,
              },
              amount: '1',
            },
            leaveTent(),
          ],
          basic: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'examining',
              text: `He turns it over once and weighs it in his palm. "There is real work in this, even off the design. Fifteen thousand. I will have a buyer for it by dusk."`,
            },
            {
              kind: 'money',
              amount: '15000',
            },
            leaveTent(),
          ],
          failed: failedSteps(),
        }),
        boardChoice(festivalPrefix, tr('Take the Core Formation board'), {
          kind: 'crafting',
          recipe: alchemyCompetitionRecipeIV.name,
          basicCraftSkill: 1,
          perfectCraftSkill: 3,
          sublimeCraftSkill: 7,
          // Same rationale as the QC board above: the second line on the
          // CF sheet is the player's own work, not their party's (issue
          // #9128).
          noCompanionBuff: true,
          sublime: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'examining',
              text: `He carries it to the lamp and turns it slowly under the light. His hand is shaking by the time he sets it down. "I have written that second line on the sheet for eleven festivals running. Today is the first time I have read it out loud. A hundred and fifty thousand. Both of these as well."`,
            },
            {
              kind: 'money',
              amount: '150000',
            },
            {
              kind: 'addItem',
              item: {
                name: sublimeAlchemyCompetitionTrophy.name,
              },
              amount: '1',
            },
            {
              kind: 'addItem',
              item: {
                name: alchemyCompetitionTrophy.name,
              },
              amount: '1',
            },
            leaveTent(),
          ],
          perfect: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'examining',
              text: `He sets it down on the cloth beside the sheet and keeps two fingers on it. "Line for line, at this realm, off a board most people walk straight past. A hundred thousand. The trophy with it."`,
            },
            {
              kind: 'money',
              amount: '100000',
            },
            {
              kind: 'addItem',
              item: {
                name: alchemyCompetitionTrophy.name,
              },
              amount: '1',
            },
            leaveTent(),
          ],
          basic: [
            {
              kind: 'speech',
              character: genericOldMan.name,
              pose: 'examining',
              text: `He holds it to the lamp and squints along the edge of it. "Sound work, short of the sheet. Thirty thousand for it."`,
            },
            {
              kind: 'money',
              amount: '30000',
            },
            leaveTent(),
          ],
          failed: failedSteps(),
        }),
      ],
    },
    {
      kind: 'gotoLabel',
      label: 'choices',
    },
  ],
});
