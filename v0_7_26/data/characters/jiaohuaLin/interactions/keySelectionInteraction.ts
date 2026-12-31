import { Key } from '@mui/icons-material';
import { CustomCharacterInteractionBlock } from '../../../../types';
import { tr } from '../../../../util/translation';
import { inheritancePieceTotal, jiaohuaLinName, selectionKeysToldAbout } from '../jiaohuaLinFlags';
import {
  artefactRelicKeyIV,
  artefactRelicKeyV,
  artefactRelicKeyVI,
  cauldronRelicKeyIV,
  cauldronRelicKeyV,
  cauldronRelicKeyVI,
  clothingRelicKeyIV,
  clothingRelicKeyV,
  clothingRelicKeyVI,
  condensationRelicKeyIV,
  condensationRelicKeyV,
  condensationRelicKeyVI,
  mountRelicKeyIV,
  mountRelicKeyV,
  mountRelicKeyVI,
  talismanRelicKeyIV,
  talismanRelicKeyV,
  talismanRelicKeyVI,
} from '../../../mysticalRegion/keys/ancientRelicKeys';
import { flag } from '../../../../util/flag';
import {
  attunementKeyVI,
  attunementKeyIV,
  attunementKeyV,
} from '../../../mysticalRegion/keys/attunementKeys';
import { attunementReplicationComplete } from '../../../quests/questFlags';

export const keySelectionInteraction: CustomCharacterInteractionBlock = {
  condition: `${selectionKeysToldAbout} == 1`,
  name: 'Get an Ancient Relic key',
  tooltip: 'Receive an Ancient Relic key from Jiaohua.',
  icon: Key,
  interaction: {
    condition: `1`,
    disableCondition: `${inheritancePieceTotal} < 10`,
    disableTooltip: `Required Inheritance Pieces: ({${inheritancePieceTotal}}/10).`,
    event: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `"Have you come for an Ancient Relic key?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Yes, I have."`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'offering',
                text: `"Take your pick."`,
              },
              {
                kind: 'conditional',
                branches: [
                  {
                    condition: `max(realm, contentRealmOverride) <= coreFormation`,
                    children: [
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: tr('Attunement Gems', {}, 'itemKindPlural'),
                            showCondition: `${attunementReplicationComplete} == 1`,
                            children: [
                              {
                                kind: 'addItem',
                                item: { name: attunementKeyIV.name },
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Artefact', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: artefactRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Clothing', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: clothingRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Condensation Art', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: condensationRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Cauldron', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: cauldronRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Mount', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: mountRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Talisman', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: talismanRelicKeyIV,
                                amount: '1',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                  {
                    condition: `max(realm, contentRealmOverride) == pillarCreation`,
                    children: [
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: tr('Attunement Gems', {}, 'itemKindPlural'),
                            showCondition: `${attunementReplicationComplete} == 1`,
                            children: [
                              { kind: 'addItem', item: { name: attunementKeyV.name }, amount: '1' },
                            ],
                          },
                          {
                            text: tr('Artefact', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: artefactRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Clothing', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: clothingRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Condensation Art', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: condensationRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Cauldron', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: cauldronRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Mount', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: mountRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Talisman', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: talismanRelicKeyV,
                                amount: '1',
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                  {
                    condition: `max(realm, contentRealmOverride) >= lifeFlourishing`,
                    children: [
                      {
                        kind: 'choice',
                        choices: [
                          {
                            text: tr('Attunement Gems', {}, 'itemKindPlural'),
                            showCondition: `${attunementReplicationComplete} == 1`,
                            children: [
                              {
                                kind: 'addItem',
                                item: { name: attunementKeyVI.name },
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Artefact', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: artefactRelicKeyVI,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Clothing', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: clothingRelicKeyVI,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Condensation Art', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: condensationRelicKeyVI,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Cauldron', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: cauldronRelicKeyVI,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Mount', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: mountRelicKeyVI,
                                amount: '1',
                              },
                            ],
                          },
                          {
                            text: tr('Talisman', {}, 'itemKind'),
                            children: [
                              {
                                kind: 'addItem',
                                item: talismanRelicKeyVI,
                                amount: '1',
                              },
                            ],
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
            text: `"No, never mind."`,
            children: [
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
      {
        kind: 'flag',
        flag: inheritancePieceTotal,
        value: `${flag(inheritancePieceTotal)}-10`,
        global: true,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'worried',
        text: `"Be careful in there, {forename}. The qi has become so dense that the remnants within have made everything vastly more powerful than your standard entrances. It would be a shame to lose my favourite helper!"`,
      },
    ],
  },
};
