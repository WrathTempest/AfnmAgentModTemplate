import { BoonBaneTile } from '../../../../types/expedition';
import { lifeFoundation } from '../../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { combatCapstoneGem } from '../../../items/pillarShards/pc/absorbers/fallenStar/combatCapstoneGem';
import { craftingCapstoneGem } from '../../../items/pillarShards/pc/absorbers/fallenStar/craftingCapstoneGem';
import { dropletRegen } from '../../../items/pillarShards/pc/absorbers/fallenStar/dropletRegen';
import { grandGemShard } from '../../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { resistanceShard } from '../../../items/pillarShards/pc/absorbers/fallenStar/resistanceShard';
import { statBoostGem } from '../../../items/pillarShards/pc/absorbers/fallenStar/statBoostGem';
import { attackGem } from '../../../items/pillarShards/pc/absorbers/jadeMine/attackGem';
import { craftingGem } from '../../../items/pillarShards/pc/absorbers/jadeMine/craftingGem';
import { defenseGem } from '../../../items/pillarShards/pc/absorbers/jadeMine/defenseGem';
import { pillGem } from '../../../items/pillarShards/pc/absorbers/jadeMine/pillGem';
import { projectionShard } from '../../../items/pillarShards/pc/absorbers/trader/projectionShard';
import { stablizerSplitter } from '../../../items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { stableSpread } from '../../../items/pillarShards/pc/channelling/heavenlySword/stableSpread';
import { qitherBeaconName } from './taiKongLocations/taiKongLocationNames';
import beaconBG from '../../../../assets/expedition/backgrounds/qitherBeaconBG.png';
import beaconIcon from '../../../../assets/expedition/qitherBeacon.png';

export const pillarShardsBoonBane: BoonBaneTile = {
  kind: 'boonBane',
  name: qitherBeaconName,
  icon: beaconIcon,
  bg: beaconBG,
  description:
    'A zone constantly leaking fluctuating qither energies. An indescribable calling faintly reaches out to you from within.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `The space is a single room with no furniture and no visible storage. The walls, floor, and ceiling are covered in dense formation work. Although not sealed, they have not decayed and faintly glow as if waiting for someone's return. When you step past the threshold, the glyphs brighten from dim to clear, and a voice comes from everywhere at once.`,
    },
    {
      kind: 'text',
      text: `<i>"Welcome, young one, to a meager master's inheritance. You've done well to survive the dangers of this collapsed world, and for that I thank you."</i>`,
    },
    {
      kind: 'text',
      text: `<i>"A fragment of me lies here waiting for the tiniest hope, choosing to leave what I could for that faintest chance. Eons ago, our world started eroding with mountains crumbling and countries vanishing into nothingness. Eventually our weakest could not handle it and they too started to fall apart soundlessly. I outlived all who I cared about and in my fury I split my soul to await. Perhaps one day one would come and have the strength we didn't."</i>`,
    },
    {
      kind: 'text',
      text: `<i>"Here within I left my insights and experience and the tools to achieve whatever you may desire. I shall not decide for you, so what do you wish to focus on for your realm?"</i>`,
    },
    {
      kind: 'label',
      label: 'levelOneChoices',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'To reach the pinnacle of combat',
          children: [
            {
              kind: 'text',
              text: `<i>"The pinnacle of combat... A staunch intent, but one with many perils. The road is wide, and your goal yet vague. What do you desire to achieve through combat?"</i>`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `I want total control over my body`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"A fine choice. All greatness is revealed through an untold amount of control, of discipline. For this... I shall bestow you this, it should do you well."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: combatCapstoneGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want boundless pools of energy`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Reserves with no compare, tireless in combat... A fine choice, and one that will have fables told of your shocking endurance."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: dropletRegen.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want my blows to strike explosively`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Why fight for ten exchanges when it can end in five? Why exchange five moves, when just one can best your opponent. With great power, all problems cease to be problems. A fine choice."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: attackGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: "I've changed my mind",
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Take your time. Rushing one's cultivation path is the peak of folly."</i>`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'levelOneChoices',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'To protect what matters to me',
          children: [
            {
              kind: 'text',
              text: `<i>"Protection... A noble pursuit but one that can be lonely at times. Never forget that you don't need to handle all matters alone down this path. Now, what sort of protection are you desiring?"</i>`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `I want to firm up my defenses`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Shoring up the cracks in your armour leaves no opportunity for your foes. If they cannot harm you, the battle is already half won."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: defenseGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want to resist the techniques used against me`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"The techniques that come naturally to residents of Linghe are both a blessing and a curse. Through the countless eons methods to empower ones affinity, or mitigate their effects, have been endlessly researched. A fine path you've chosen."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: resistanceShard.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I've changed my mind`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Take your time. Rushing one's cultivation path is the peak of folly."</i>`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'levelOneChoices',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'To discover the full depth of crafting',
          children: [
            {
              kind: 'text',
              text: `<i>"Crafting... Forging... Alchemy... This world holds infinite truths, and to greedily try to consume them all is beyond most. I can offer you assistance but not full mastery. What do you desire?"</i>`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `I want to make my own crafting path`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Perhaps not wholly unique in the endless expanse this world has lasted, this should open your eyes to possibilites you'd have never seen before."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: craftingCapstoneGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want my power to be unmatched`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"A wholehearted focus on one discipline and a return to basics... All building blocks stand upon the source, and I've always taught my own this method as well. I approve of this path greatly."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: craftingGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want to be the best at using crafted creations`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Perhaps anyone may acquire a heaven's pill, or a legendary artefact. But only you shall host the knowledge on their true functions. Only you will draw forth the power deep within."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: pillGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I've changed my mind`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Take your time. Rushing one's cultivation path is the peak of folly."</i>`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'levelOneChoices',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'To push my myself beyond the limit',
          children: [
            {
              kind: 'text',
              text: `<i>"You want to break past your limits... I have some options, but some limits can only be pushed so far. What are you looking to progress in?"</i>`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `I want to improve everything`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Perhaps it's greed... or perhaps a desparate desire... Either way, I can fulfill this request, but an improvement on this scale bears heavy on your body, and can only be utilized once."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: grandGemShard.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want to focus on one aspect`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Finding your shortcomings and sealing those gaps is an excellent mindset. Forsaking the chance to leap to heaven all at once is one that takes courage. This choice may not instantly return shocking results, but will grow to be a exceedingly precious backbone for your journey."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: statBoostGem.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want to expand my item usage capabilities`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"An interesting choice... To expand one's mind and increase the simultaneous utilization of tools comes at a steep cost. A fitting choice for those who wield vast arsenals, but difficult to warrant for any else."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: projectionShard.name },
                          count: 1,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I've changed my mind`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Take your time. Rushing one's cultivation path is the peak of folly."</i>`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'levelOneChoices',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: `To construct a foundation like no other`,
          children: [
            {
              kind: 'text',
              text: `<i>"A stable foundation... Yes that is the ultimate goal isn't it. Worry not, I have just the thing. Make your choice."</i>`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `I want to be completely stable`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"So soon you've taken my words to heart! While this will not directly bestow benefits on your body and soul, this will be a key part of your future pillar."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: lifeFoundation.name },
                          count: 2,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want to guide qither firmly`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Scant few can accumulate enough qither for a formidable pillar. I grant these to you in hope to fulfill your wish as well as provide you the method to seek greedier boons in your future cultivation."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: stablizerSplitter.name },
                          count: 3,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I want qither to overflow and lock the foundation`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Spoken aloud, it sounds foolish. But for me it is as simple as can be. Nary a few can condense the qither to properly utilize these, I believe you will fulfill the requisites and reach limitless heights."</i>`,
                    },
                    {
                      kind: 'addToFound',
                      items: [
                        {
                          item: { name: stableSpread.name },
                          count: 3,
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: `You carefully hold the shard in your hands, before wrapping it gently and storing it away. You bow and give thanks and begin to turn to leave.`,
                    },
                  ],
                },
                {
                  text: `I've changed my mind`,
                  children: [
                    {
                      kind: 'text',
                      text: `<i>"Take your time. Rushing one's cultivation path is the peak of folly."</i>`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'levelOneChoices',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'taiKongSlotGranted != 1 && bonusTiles < 10 && realm <= pillarCreation',
          children: [
            {
              kind: 'text',
              text: `The voice continues before you can leave: <i>"A moment, please. Our kind were a peak race and highly sought after for our knowledge of every race's energy flow. Your cultivation is approaching the limit of <rlm>Pillar Creation</rlm> and yet I can see you still have room for growth. I will impart what meager power I have left to unlock some of your potential."</i>`,
            },
            {
              kind: 'text',
              text: `Something settles into the fundamental structure of your body and soul, not a technique, not a qi supplement, but a structural change. Qi flows smoother and less impeded, as if a blocking was removed. One you couldn't even sense that you had.`,
            },
            {
              kind: 'text',
              text: `<i>"Regardless of the race, all must utilize scant qither to empower themselves and create a foundation that will stand up to external forces. What I've done is simply removed some impurities within you, which should allow you to marginally expand your pillar. With that, I've exhausted much of the energy I've saved and must enter a period of rest. I leave my hope with you young one, take care."</i>`,
            },
            { kind: 'increasePillarSlots', amount: `1` },
            { kind: 'flag', flag: 'taiKongSlotGranted', value: '1', global: true },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `The formation dims back to its resting glow. The voice does not speak again.`,
    },
  ],
};

export const taiKongBoonBaneTiles: BoonBaneTile[] = [pillarShardsBoonBane];
