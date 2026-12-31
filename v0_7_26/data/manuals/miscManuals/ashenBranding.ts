import { ManualItem } from '../../../types';
import { ashenBurst } from '../../techniques/none/ancientTaiKong/ashenBurst';
import { designateSource } from '../../techniques/none/ancientTaiKong/designateSource';
import { flameInfusion } from '../../techniques/none/ancientTaiKong/flameInfusion';
import { ignition } from '../../techniques/none/ancientTaiKong/ignition';
import { induceTheFlame } from '../../techniques/none/ancientTaiKong/induceTheFlame';
import { settleTheAsh } from '../../techniques/none/ancientTaiKong/settleTheAsh';
import icon from '../../../assets/manual/celestialManual.png';

export const ashenBranding: ManualItem = {
  kind: 'manual',
  highlightTechnique: ashenBurst.name,
  style: {
    name: 'Ashen Branding',
    stances: [
      {
        name: 'Mark Thy Enemy',
        stance: [
          induceTheFlame.name,
          settleTheAsh.name,
          ignition.name,
          settleTheAsh.name,
          designateSource.name,
          ignition.name,
          designateSource.name,
        ],
        stanceRule: {
          kind: 'opener',
          position: 0,
        },
      },
      {
        name: 'Retreat To Ash',
        stance: [
          ignition.name,
          settleTheAsh.name,
          settleTheAsh.name,
          ignition.name,
          designateSource.name,
          settleTheAsh.name,
          designateSource.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 0,
        },
      },
      {
        name: 'Reignite The Ashes',
        stance: [
          designateSource.name,
          designateSource.name,
          ignition.name,
          flameInfusion.name,
          settleTheAsh.name,
          settleTheAsh.name,
          ashenBurst.name,
        ],
        stanceRule: {
          kind: 'rotation',
          position: 1,
        },
      },
    ],
  },
  name: 'Ashen Branding',
  description:
    "A time aged manual utilized by ancient lifeforms. The techniques described are ones that seek to reach the peak of flame arts. The true wonder and power of flame is the purest use. When one is cold, they huddle around a fire. When one is hungry, a fire burns to prepare food. Many people once practiced sending off their loved ones with fire and glory. Fire alone does not carry intent, but the user's purpose drives its primary force. The ashes of fire too are a valid tool for one well versed in flames. If one finds themselves crossed with a true master, not only will one be powerless against the ashen encasement, but the burning reignition will be the final sight they see.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};
