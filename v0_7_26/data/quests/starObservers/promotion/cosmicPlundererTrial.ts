import { Quest } from '../../../../types';
import { astronomerJiaName } from '../../../characters/characterNames';
import { moHaolangName } from '../../../characters/moHaolang/moHaolangFlags';
import { observerReceptionist } from '../../../characters/observerReceptionist';
import { observerRecipes } from '../../../flags/guildFlags';
import { fallingStarObservatoryName, starObserversName } from '../../../locations/locationNames';
import { prismaticComet } from '../../../monsters/fallenStar/prismaticComet';
import { stellarFragment } from '../../../monsters/fallenStar/stellarFragment';

export const cosmicPlundererTrial: Quest = {
  name: 'Cosmic Plunderer Trial',
  description: 'Prove yourself to earn the rank of Cosmic Plunderer.',
  category: 'guild',
  guild: starObserversName,
  steps: [
    {
      kind: 'event',
      event: {
        location: fallingStarObservatoryName,
        steps: [
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"You're here, welcome back. Are you ready to begin the trial?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"Yes, I'm ready."`,
                children: [],
              },
              {
                text: `"Sorry, not yet."`,
                children: [
                  {
                    kind: 'speech',
                    character: observerReceptionist.name,
                    text: `"No problem, return once you have prepared yourself."`,
                  },
                  {
                    kind: 'exit',
                    preventQuestStepCompletion: true,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'bowing',
            text: `"Excellent, then if you'll follow me, you will once again enter our trial chamber. The beasts you'll be fighting this time will be a far more authetic version. So don't look down on it. As before, there is no risk to your life, so good luck."`,
          },
          {
            kind: 'combat',
            enemies: [
              {
                ...stellarFragment,
                spawnCondition: {
                  hpMult: 0.8,
                  buffs: [],
                },
              },
              {
                ...stellarFragment,
                spawnCondition: {
                  hpMult: 0.9,
                  buffs: [],
                },
              },
              {
                ...prismaticComet,
                spawnCondition: {
                  hpMult: 0.75,
                  buffs: [],
                },
              },
            ],
            victory: [
              {
                kind: 'text',
                text: `As the projections fade away, it reveals ${observerReceptionist.name} standing a short distance away.`,
              },
              {
                kind: 'speech',
                character: observerReceptionist.name,
                pose: 'smiling',
                text: `"Splendid work! Those are beasts we've seen time and time again appear along with fallen stars, so your victory over them signifies you are essentially prepared for combat against fallen stars. Of course, we can't emulate them at their maximum strength, but your experience today will lend much aid in your exploits later on in your cultivation."`,
              },
            ],
            defeat: [
              {
                kind: 'speech',
                character: observerReceptionist.name,
                pose: 'smiling',
                text: `"Defeated? Don't let it get you down. Return when you feel you are ready once more."`,
              },
              {
                kind: 'exit',
                preventQuestStepCompletion: true,
              },
            ],
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"Your fortitude and strength has received approval, and the trial is deemed passed with flying colors! Going forth you are now one of our elite <name>Cosmic Plunderers</name>!"`,
          },
          {
            kind: 'advanceGuildRank',
            guild: starObserversName,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            text: `"Your responsibilities have become much heavier going forth. With your abilities, you now qualify to assist others like the star raiders in their assault against the fallen star beasts. Our resources aren't sourced solely from stars dismantled by them, otherwise it'd be up to luck if we get any of the good stuff, so of course we will be relying on you in the near future to handle some yourself!"`,
          },
          {
            kind: 'speech',
            character: observerReceptionist.name,
            pose: 'smiling',
            text: `"And as per usual, the recipe hall is once more open free of charge due to your rank up, so we will welcome you there with open arms when you are ready. Thank you as always for your hard work and dedication {forename}."`,
          },
          {
            kind: 'flag',
            flag: observerRecipes,
            value: `${observerRecipes} + 1`,
            global: true,
          },
          {
            kind: 'text',
            text: `As you exit the guild headquarters, you find a familiar beast face waiting on the corner of a nearby building.`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'smiling',
            text: `"I've heard you've made quite the name for yourself here. Your strength is rising rapidly and that's good, but I've got bad news."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'stern',
            text: `"Not to burst your little celebratory bubble here, but I came to tell ${astronomerJiaName} and you that you need to hurry up."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            pose: 'thoughtful',
            text: `"After reflection, the stars are occurring more frequently, and are carrying more beasts than ever before, and so I have less time than ever. If you don't hurry up, you won't be able to protect what you need to."`,
          },
          {
            kind: 'speech',
            character: moHaolangName,
            text: `"I already left my message for ${astronomerJiaName}, but I waited for you since they told me you were here. With that said, I have to go. I can't go a day now without being notified of another star. Take care."`,
          },
        ],
      },
      hint: `Pass the trial of the Star Observers.`,
    },
  ],
  rewards: [],
};
