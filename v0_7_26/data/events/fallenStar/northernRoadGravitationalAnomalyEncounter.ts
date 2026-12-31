import { LocationEvent } from '../../../types/location';
import { getNumericReward } from '../../../util/getNumericReward';
import { shardsV } from '../../items/technique/shard';
import { gravitationalAnomaly } from '../../monsters/fallenStar/gravitationalAnomaly';
import { createWorldRejectedEnemy } from './createWorldRejectedEnemy';

const northernRoadGravitationalAnomalyFound = 'northernRoadGravitationalAnomalyFound';

const northernRoadGravitationalAnomaly = createWorldRejectedEnemy(
  gravitationalAnomaly,
  'World-Rejected Gravitational Anomaly',
  0.0012,
  0.008,
);

export const northernRoadGravitationalAnomalyEncounter: LocationEvent = {
  rarity: 'transcendent',
  pity: true,
  condition: `${northernRoadGravitationalAnomalyFound} == 0`,
  event: [
    {
      kind: 'text',
      text: 'Your next step never lands. Stones rip out of the wheel ruts and drag your boot sideways, pulling you toward the ditch. You drive qi through your planted leg as the earth between you and the drop folds inward in long, cracking furrows.',
    },
    {
      kind: 'text',
      text: 'A hunched creature crouches beneath a storm of orbiting rock. Broken slabs hammer against one another above its stone-plated back, spraying sparks around two white eyes and a crown of jagged stone. When it raises one hand toward you, the pull doubles and your heel ploughs a trench through the road.',
    },
    {
      kind: 'text',
      text: "The qi saturating the roadside prickles against your boots. Below, orange fissures spread without pause across the creature's stone-plated body. Half the orbiting rocks slam into the ditch as its raised arm breaks at the elbow and collapses into dust.",
    },
    {
      kind: 'text',
      text: 'The pull on your body slackens. Another plate slides from the creature and disintegrates in the mud, exposing a bright core already crossed by orange cracks. The remaining slabs begin circling faster as the creature reaches for you with its other hand.',
    },
    {
      kind: 'flag',
      flag: northernRoadGravitationalAnomalyFound,
      value: '1',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Keep to the road and watch',
          children: [
            {
              kind: 'text',
              text: 'You stay beyond the edge of the hollow. The orange cracks spread until the creature can no longer hold its shape. Its stone plates fall inward, crushing the bright fragments beneath them, and the dust above the ditch drops all at once.',
            },
          ],
        },
        {
          text: 'Attack before it collapses',
          children: [
            {
              kind: 'combat',
              enemies: [northernRoadGravitationalAnomaly],
              victory: [
                {
                  kind: 'text',
                  text: 'The pull across the hollow vanishes when the creature breaks apart. Stones drop from the air around you, leaving ten crystal splinters among them. Several spirit stones lie pressed into the earth beneath the body.',
                },
                {
                  kind: 'dropItem',
                  items: shardsV.map((shard) => ({ item: { name: shard.name }, amount: '1' })),
                  count: '10',
                },
                {
                  kind: 'money',
                  amount: '' + getNumericReward(1000, 'qiCondensation', 'Early'),
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: 'The weight around the creature drives you to one knee. You force yourself back onto the road before it can reach you. Orange fractures consume its torso before it can follow, and the creature folds inward with a crack that sends every orbiting stone into the mud.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
