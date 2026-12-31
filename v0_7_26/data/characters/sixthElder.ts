import { meridianSealingPalm } from '../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { disruptingThrow } from '../battleArts/none/utility/disruptingThrow';
import { goldenGuardian } from '../battleArts/fist/finisher/goldenGuardian';
import { desperateEvasion } from '../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../types/character';

// Art prompt: 1woman, solo female character, only one person, elderly xianxia sect elder, full body, natural adult proportions, slender upright build, warm brown lined skin, very long white hair loosely tied back with a small gold hair comb, keen amused eyes, calm authoritative smile, composed idle pose holding a tall staff upright beside her, layered ivory, sand-gold, and brown elder robes, broad shoulder mantle, mountain medallions, carved jade-and-bronze staff head, cloth shoes
import sixthElderImg from '../../assets/npc/sixthElder.png';
import sixthElderOfferingPose from '../../assets/npc/sixthElder-offering.png';
import sixthElderPointingPose from '../../assets/npc/sixthElder-pointing.png';
import sixthElderSternPose from '../../assets/npc/sixthElder-stern.png';
import { eldersPatternComplete } from '../quests/questFlags';
import { sixthMountainName } from '../locations/locationNames';
import { sixthElderName } from './characterNames';
import portraitAsset from '../../assets/npc/sixthElderPortrait.png';

export const sixthElderUnlocked = 'sixthElderUnlocked';

export const sixthElder: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: disruptingThrow,
    finisher: goldenGuardian,
    lifesaving: desperateEvasion,
  },
  gender: 'female',
  name: sixthElderName,
  allegiance: 'Nine Mountains',
  sectMembership: {
    rank: 'elder',
    rankProgression: 'fixed',
    elderSeat: 6,
  },
  bio: "The Sixth Elder of the Nine Mountain Sect, Gu Wanshu. She keeps the sect's archives and the sealed reliquary on the sixth of the nine peaks, and she chairs the Elder Council that convenes there. She is older even than her husband, the Vault Curator, and across her tenure she has read every charter, ledger, and judgment the sect has set down. Disciples who bring her half a story leave corrected on the rest of it.",
  image: sixthElderImg,
  poses: {
    offering: sixthElderOfferingPose,
    pointing: sixthElderPointingPose,
    stern: sixthElderSternPose,
  },
  portrait: portraitAsset,
  condition: sixthElderUnlocked,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      talkInteraction: [
        {
          condition: `${eldersPatternComplete} == 1`,
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      pose: 'offering',
                      text: `Gu Wanshu rises at your entrance. She leaves the chair across from her tucked beneath the table and draws out the one beside her own. "Senior {forename}. Sit with me. What did you come to discuss?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      pose: 'stern',
                      text: `Gu Wanshu looks up from her ledger and marks her place. "Few make it this far. Sit, and tell me what you came for."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'label',
              label: 'options',
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Tell me about the Elder Council."`,
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      pose: 'pointing',
                      text: `"The council sits in the chamber behind me, when it sits at all. Nine seats, though we have rarely filled them all in my lifetime. We rule on what the sect cannot settle further down the slopes. Who is raised to elder. Who is censured. Where the sect spends its strength when two mountains both want it."`,
                    },
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      text: `"I keep the council's records and I vote like the rest. What sets me apart is memory. I can tell you how every elder voted on every matter put to this chamber, from further back than most of them have lived." She taps the closed ledger. "Is there anything else?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"What is kept in the archives?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      pose: 'pointing',
                      text: `"Everything the sect has bothered to write down. Founding charters. Lineage rolls back to Ying Meihua's first students. Tribute ledgers, mission tallies, the judgments of every council that ever sat up here." She gestures to the shelves with the back of her hand. "The open records are yours to consult."`,
                    },
                    {
                      kind: 'rankReactiveDialogue',
                      playerBelow: [
                        {
                          kind: 'speech',
                          character: sixthElderName,
                          pose: 'stern',
                          text: `"The sealed archives are limited to those trusted as elders. Your current rank does not grant access."`,
                        },
                      ],
                      playerEqual: [
                        {
                          kind: 'speech',
                          character: sixthElderName,
                          text: `"As an elder, you may request access to the sealed archives. The council will want a reason before it votes."`,
                        },
                      ],
                      playerAbove: [
                        {
                          kind: 'speech',
                          character: sixthElderName,
                          text: `"As an elder, you may request access to the sealed archives. The council will want a reason before it votes."`,
                        },
                      ],
                    },
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      text: `"Anything else?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"And the reliquary?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      pose: 'stern',
                      text: `"Sealed, and it stays sealed." She holds your gaze. "Behind those doors is everything the sect has gathered that is too dangerous to leave on an open shelf. The council opens them, for cause, by vote. Not for a single elder who has decided they have earned a reward."`,
                    },
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      text: `"Bring the council a reason and a vote, and the doors open. Until then, look at them all you like. Anything else?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"How long have you held this seat?"`,
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      text: `"Longer than anyone else in the sect has been alive. My husband keeps the vault below, I keep the records up here." She huffs once, short and dry. "He still climbs up to argue with me twice a season. Anything else?"`,
                    },
                    {
                      kind: 'gotoLabel',
                      label: 'options',
                    },
                  ],
                },
                {
                  text: `"Nothing for now."`,
                  children: [
                    {
                      kind: 'speech',
                      character: sixthElderName,
                      text: `"Then go. I keep long hours up here. Climb the steps again when you have another question, and I will be at this desk." She opens the ledger again to her marked page.`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      shopInteraction: [],
      stats: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: sixthMountainName,
        },
      ],
    },
  ],
};
