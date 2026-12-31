import { redirectLeft } from '../items/pillarShards/pc/channelling/jadeMine/redirectLeft';
import { redirectRight } from '../items/pillarShards/pc/channelling/jadeMine/redirectRight';
import { separatorLeft } from '../items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../items/pillarShards/pc/channelling/jadeMine/separatorRight';
import { wanfuShard } from '../items/pillarShards/lf/absorbers/jadeMine/wanfuShard';
import { pianfenLeftShard } from '../items/pillarShards/lf/channelling/jadeMine/pianfenLeftShard';
import { qiyuanShard } from '../items/pillarShards/lf/absorbers/jadeMine/qiyuanShard';
import { shengshengShard } from '../items/pillarShards/lf/absorbers/jadeMine/shengshengShard';
import { greaterZhongRightShard } from '../items/pillarShards/lf/channelling/jadeMine/greaterZhongRightShard';
import { greaterZhongLeftShard } from '../items/pillarShards/lf/channelling/jadeMine/greaterZhongLeftShard';
import { mergeAverage } from '../items/pillarShards/pc/channelling/craftable/mergeAverage';
import { mergeShard } from '../items/pillarShards/pc/channelling/jadeMine/mergeShard';
import { tSplitter } from '../items/pillarShards/pc/channelling/jadeMine/tSplitter';
import { splitRight } from '../items/pillarShards/pc/channelling/jadeMine/splitRight';
import { splitLeft } from '../items/pillarShards/pc/channelling/jadeMine/splitLeft';
import { strongholdCultivationTier } from '../quests/demonicStrongholdFlags';
import { CalendarEvent } from '../../types/calendar';
import { EventStep } from '../../types/event';
import { curatorUnlocked, curator } from '../characters/curator';
import { nineMountainSect } from '../locations/sect/nineMountainSect';
import {
  bodyForgingCore,
  bodyForgingInner,
  bodyForgingOuter,
} from './resourceDistributionBodyForging';
import {
  coreFormationCore,
  coreFormationInner,
  coreFormationOuter,
} from './resourceDistributionCoreFormation';
import {
  lifeFlourishingCore,
  lifeFlourishingInner,
  lifeFlourishingOuter,
} from './resourceDistributionLifeFlourishing';
import {
  meridianOpeningCore,
  meridianOpeningInner,
  meridianOpeningOuter,
} from './resourceDistributionMeridianOpening';
import { mundaneCore, mundaneInner, mundaneOuter } from './resourceDistributionMundane';
import {
  pillarCreationCore,
  pillarCreationInner,
  pillarCreationOuter,
} from './resourceDistributionPillarCreation';
import {
  qiCondensationCore,
  qiCondensationInner,
  qiCondensationOuter,
} from './resourceDistributionQiCondensation';
import { SECT_RESOURCE_DISTRIBUTION_MONTH } from '../sect/sectPromotionSchedule';

const mundane: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `coreDisciple == 1`,
        children: mundaneCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: mundaneInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: mundaneOuter,
      },
    ],
  },
];
const bodyForging: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `coreDisciple == 1`,
        children: bodyForgingCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: bodyForgingInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: bodyForgingOuter,
      },
    ],
  },
];
const meridianOpening: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `coreDisciple == 1`,
        children: meridianOpeningCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: meridianOpeningInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: meridianOpeningOuter,
      },
    ],
  },
];
const qiCondensation: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `coreDisciple == 1`,
        children: qiCondensationCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: qiCondensationInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: qiCondensationOuter,
      },
    ],
  },
];
const coreFormation: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `elder == 1`,
        children: coreFormationOuter,
      },
      {
        condition: `coreDisciple == 1`,
        children: coreFormationCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: coreFormationInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: coreFormationOuter,
      },
    ],
  },
];
const pillarCreation: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `elder == 1`,
        children: pillarCreationOuter,
      },
      {
        condition: `coreDisciple == 1`,
        children: pillarCreationCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: pillarCreationInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: pillarCreationOuter,
      },
    ],
  },
];
const lifeFlourishing: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `elder == 1`,
        children: lifeFlourishingOuter,
      },
      {
        condition: `coreDisciple == 1`,
        children: lifeFlourishingCore,
      },
      {
        condition: `innerDisciple == 1`,
        children: lifeFlourishingInner,
      },
      {
        condition: `innerDisciple != 1`,
        children: lifeFlourishingOuter,
      },
    ],
  },
];
export const resourceDistributionEvent: CalendarEvent = {
  name: 'Sect Resource Distribution',
  condition: '1',
  year: 1066,
  month: SECT_RESOURCE_DISTRIBUTION_MONTH,
  event: {
    location: nineMountainSect.name,
    steps: [
      {
        kind: 'flag',
        flag: curatorUnlocked,
        value: '1',
        global: true,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: 'realm > 5',
            children: lifeFlourishing,
          },
          {
            condition: 'realm > 4',
            children: pillarCreation,
          },
          {
            condition: 'realm > 3',
            children: coreFormation,
          },
          {
            condition: 'realm > 2',
            children: qiCondensation,
          },
          {
            condition: 'realm > 1',
            children: meridianOpening,
          },
          {
            condition: 'realm > 0',
            children: bodyForging,
          },
          {
            condition: '1',
            children: mundane,
          },
        ],
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
            children: [
              {
                kind: 'speech',
                character: curator.name,
                pose: 'offering',
                text: `"Here is your allocation from the ravine branch." The curator opens a divided case for you. "Choose the shards you need."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `3 ${splitLeft.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: splitLeft.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${splitRight.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: splitRight.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${tSplitter.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [
                      { kind: 'addItem', item: { name: tSplitter.name }, amount: '3' },
                    ],
                  },
                  {
                    text: `1 ${mergeShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: mergeShard.name }, amount: '1' }],
                  },
                  {
                    text: `1 ${mergeAverage.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: mergeAverage.name }, amount: '1' }],
                  },
                  {
                    text: `3 ${redirectLeft.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: redirectLeft.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${redirectRight.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: redirectRight.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${separatorLeft.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: separatorLeft.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${separatorRight.name}`,
                    showCondition: `${strongholdCultivationTier} >= 1 && realm >= pillarCreation`,
                    children: [{ kind: 'addItem', item: { name: separatorRight.name }, amount: '3' }],
                  },
                  {
                    text: `3 ${greaterZhongLeftShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [
                      { kind: 'addItem', item: { name: greaterZhongLeftShard.name }, amount: '3' },
                    ],
                  },
                  {
                    text: `3 ${greaterZhongRightShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [
                      { kind: 'addItem', item: { name: greaterZhongRightShard.name }, amount: '3' },
                    ],
                  },
                  {
                    text: `3 ${shengshengShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [
                      { kind: 'addItem', item: { name: shengshengShard.name }, amount: '3' },
                    ],
                  },
                  {
                    text: `3 ${qiyuanShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [{ kind: 'addItem', item: { name: qiyuanShard.name }, amount: '3' }],
                  },
                  {
                    text: `1 ${pianfenLeftShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [
                      { kind: 'addItem', item: { name: pianfenLeftShard.name }, amount: '1' },
                    ],
                  },
                  {
                    text: `1 ${wanfuShard.name}`,
                    showCondition: `${strongholdCultivationTier} >= 2 && realm >= lifeFlourishing`,
                    children: [{ kind: 'addItem', item: { name: wanfuShard.name }, amount: '1' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  recurrenceYears: 1,
};
