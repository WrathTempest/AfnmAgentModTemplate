import { Quest } from '../../../../types';
import { alphaPlus } from '../../../../util/alphaBuff';
import { realmbreaker } from '../../../../util/realmbreaker';
import { lenYueying } from '../../../characters/lenYueying';
import {
  buzzingRuinsName,
  immortalFangSocietyName,
  shenHendaCityName,
} from '../../../locations/locationNames';
import { stoneBeeRealmbreaker } from '../../../monsters/coreFormation/stoneBee';

const thirdToFourthRealmbreakerBeaten = 'thirdToFourthRealmbreakerBeaten';

const lifeFlourishingStoneBee = {
  ...alphaPlus(stoneBeeRealmbreaker),
  name: stoneBeeRealmbreaker.name,
  displayName: stoneBeeRealmbreaker.displayName,
};

export const thirdToFourth: Quest = {
  name: 'The Hollow Realms',
  description: 'Hunt the Realmbreaker beneath the Buzzing Ruins, then report to the First Fang.',
  category: 'guild',
  guild: immortalFangSocietyName,
  steps: [
    {
      kind: 'event',
      hint: 'Hunt the Realmbreaker beneath the Buzzing Ruins.',
      completionCondition: thirdToFourthRealmbreakerBeaten,
      event: {
        location: buzzingRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'The qi thickens as you descend beneath the half-buried door of the Buzzing Ruins. Drawing a breath brings enough into your meridians that you must slow your circulation, yet the pressure continues to build with every chamber you cross.',
          },
          {
            kind: 'text',
            text: 'A patrol left its packs beside a split passage. Two lanterns still burn on the floor, and a snapped spear lies beneath a layer of grey stone dust. The buzzing ahead shakes grains loose from the ceiling and sends them jumping across the spearhead.',
          },
          {
            kind: 'text',
            text: 'The Stone Bee clings to the wall above a honeycomb of grey mineral cells, its gold-veined body large enough to cover the chamber door. Its core flashes beneath the plates of its abdomen, and the pressure around it continues to rise while smaller bees crawl from the cells below. The Realmbreaker tears free from the wall and drops towards you with its stinger levelled at your chest.',
          },
          {
            kind: 'combat',
            enemies: realmbreaker(lifeFlourishingStoneBee),
            numEnemies: 1,
            victory: [
              {
                kind: 'flag',
                flag: thirdToFourthRealmbreakerBeaten,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'The Stone Bee strikes the chamber floor, one wing scraping across the stone until the buzzing stops. Its presence vanishes from your senses, and the steady increase in pressure ends. What it already released still hangs thick among the mineral cells.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The Stone Bee drives you back through the split passage while its swarm fills the space around your head and hands. You retreat beyond the half-buried door before its Life Flourishing pressure eases enough for you to steady your circulation.',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Report to the First Fang in Shen Henda City.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: immortalFangSocietyName,
          },
          {
            kind: 'text',
            text: "You set the Stone Bee's dense core on the survey map. Len lifts it, tests its weight in one hand, then places it over the lowest chamber.",
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'smiling',
            text: `"Good. No more lives will be lost to this unnatural thing."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"The beast was Life Flourishing. Why did it not have its own life?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"Well. That is quite the question. Come, sit." He gestures at the chair opposite him. "Have you heard of the Hollow Realms?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"No"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'shrugging',
            text: `"It's... more of a designation than anything else. Now, when you cultivate, the art you follow has you turning your qi, your power inward at your soul, correct? Well, what if you didn't?"`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What do you mean?"`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"If the qi of a breakthrough is instead focused on the body, and the surface layers of the soul. It doesn't form a pillar. Doesn't nurture a soul world. Doesn't form life. A shell, powerful yes, but hollow within. A Hollow Realm."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'pointing',
            text: `"Beasts that cultivate invariably do this. I suspect a demonic cultivator performs a similar act. The body is strengthened, but the soul within is left to rot."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            text: `"The excess strength leaks out, qi that recirculates into the world. That is why Realmbreakers must be killed, not just avoided. Left unchecked, they would provide the qi for others of their kind, and those more. On and on until the wave blots out civilisation."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'stern',
            text: `"But, to your question. A Life Flourishing beast is nothing like a Life Flourishing cultivator. No life, no figment. Intense strength, enough to match most cultivators, potentially even exceed some. But limited in oh so many ways."`,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'weary',
            text: `He sighs again. "Still, there is so much more to learn. To understand of the source of all this. For now, I'm simply glad to have another to help shoulder the burden. So, congratulations on your promotion, {forename}."`,
          },
          {
            kind: 'advanceGuildRank',
            guild: immortalFangSocietyName,
          },
          {
            kind: 'speech',
            character: lenYueying.name,
            pose: 'smiling',
            text: `"Stay safe, and good luck."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
