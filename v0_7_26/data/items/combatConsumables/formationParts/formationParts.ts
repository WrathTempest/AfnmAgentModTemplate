import { auctionParts } from './auctionParts/auctionParts';
import { formationBead } from './formationBead';
import { formationBell } from './formationBell';
import { formationBlade } from './formationBlade';
import { formationKnot } from './formationKnot';
import { formationLotus } from './formationLotus';
import { formationPoison } from './formationPoison';
import { formationPrism } from './formationPrism';
import { formationResonantRing } from './formationResonantRing';
import { formationShield, formationShieldV } from './formationShield';
import { formationSpindle } from './formationSpindle';
import { formationTaproot } from './formationTaproot';
import { formationTonic, formationTonicV } from './formationTonic';
import { formationWard } from './formationWard';
import { formationWhetstone } from './formationWhetstone';
import { heavenflowTablet } from './heavenflowTablet';
import { myriadMirror } from './myriadMirror';
import { myriadSpiritSlip } from './myriadSpiritSlip';

export const formationParts = [
  formationBlade,
  formationBead,
  formationWhetstone,
  formationBell,
  formationShield,
  formationShieldV,
  formationPoison,
  formationTonic,
  formationTonicV,
  myriadMirror,
  myriadSpiritSlip,
  formationResonantRing,
  formationSpindle,
  formationWard,
  formationKnot,
  formationPrism,
  formationTaproot,
  formationLotus,
  heavenflowTablet,
  ...auctionParts,
];
