// Shared configuration for the ornate dialog border/title art. Extracted from
// FancyBorder so the border edge, corners, and title banner can be reused elsewhere
// (e.g. framing the tournament fight button) without duplicating the asset wiring.
import { BorderType } from '../../types';

import cornerImg from '../../assets/ui/corner.png';
import edgeImg from '../../assets/ui/edge.png';
import cornerMysticImg from '../../assets/ui/cornerMystic.png';
import edgeMysticImg from '../../assets/ui/edgeMystic.png';
import cornerExpedition1Img from '../../assets/ui/cornerExpedition1.png';
import cornerExpedition2Img from '../../assets/ui/cornerExpedition2.png';
import edgeExpeditionImg from '../../assets/ui/edgeExpedition.png';
import cornerExpeditionSmallImg from '../../assets/ui/cornerExpeditionSmall.png';
import edgeExpeditionSmallImg from '../../assets/ui/edgeExpeditionSmall.png';
import cornerJadeDragon1Img from '../../assets/ui/cornerJadeDragon1.png';
import cornerJadeDragon2Img from '../../assets/ui/cornerJadeDragon2.png';
import cornerJadeDragon3Img from '../../assets/ui/cornerJadeDragon3.png';
import edgeJadeDragonImg from '../../assets/ui/edgeJadeDragon.png';

import titleLeftImg from '../../assets/ui/dialogTitleLeft.png';
import titleLeftMysticImg from '../../assets/ui/dialogTitleLeftMystic.png';
import titleLeftExpeditionImg from '../../assets/ui/dialogTitleLeftExpedition.png';
import titleLeftJadeDragonImg from '../../assets/ui/dialogTitleJadeDragonLeft.png';

import titleRightImg from '../../assets/ui/dialogTitleRight.png';
import titleRightMysticImg from '../../assets/ui/dialogTitleRightMystic.png';
import titleRightExpeditionImg from '../../assets/ui/dialogTitleRightExpedition.png';
import titleRightJadeDragonImg from '../../assets/ui/dialogTitleJadeDragonRight.png';

import titleLeftSmallImg from '../../assets/ui/dialogTitleLeftSmall.png';
import titleRightSmallImg from '../../assets/ui/dialogTitleRightSmall.png';

import titleCenterImg from '../../assets/ui/dialogTitleCenter.png';
import titleCenterMysticImg from '../../assets/ui/dialogTitleCenterMystic.png';
import titleCenterExpeditionImg from '../../assets/ui/dialogTitleCenterExpedition.png';
import titleCenterJadeDragonImg from '../../assets/ui/dialogTitleJadeDragonCenter.png';

/** Rendered size (px) of a border edge/corner tile when a border type omits its own. */
export const DEFAULT_BORDER_SIZE = 128;
/** Default horizontal overlap (px) of the title text into the left/right caps. */
export const DEFAULT_TITLE_OVERLAP = 30;

/** The four corner slots of a border, in render order. */
export type BorderCorner = 'topLeft' | 'topRight' | 'bottomRight' | 'bottomLeft';

export interface BorderDetails {
  cornerImage: string;
  cornerVariants?: string[];
  /**
   * Corner images locked to a specific position. Any corner listed here always uses the
   * given image; the remaining corners keep picking randomly from cornerVariants.
   */
  fixedCorners?: Partial<Record<BorderCorner, string>>;
  edgeImage: string;
  titleRightImage: string;
  titleLeftImage: string;
  titleCenterImage: string;
  titleRightSmallImage: string;
  titleLeftSmallImage: string;
  borderOffset: number;
  /** Rendered height (px) of the title banner art. Omit to use the art's natural height. */
  titleSize?: number;
  /**
   * Set when the title banner art is dark. The title text flips from the dark brown used
   * on the golden plaques to gold with a dark shadow so it stays readable.
   */
  darkTitle?: boolean;
  titleYOffset?: number;
  titleTextOffset?: number;
  titleTextSize?: number;
  titleOverlap?: number;
  borderSize?: number;
}

export const borders: Record<BorderType, BorderDetails> = {
  wood: {
    cornerImage: cornerImg,
    edgeImage: edgeImg,
    titleRightImage: titleRightImg,
    titleLeftImage: titleLeftImg,
    titleCenterImage: titleCenterImg,
    titleRightSmallImage: titleRightSmallImg,
    titleLeftSmallImage: titleLeftSmallImg,
    borderOffset: -16,
  },
  mystic: {
    cornerImage: cornerMysticImg,
    edgeImage: edgeMysticImg,
    titleRightImage: titleRightMysticImg,
    titleLeftImage: titleLeftMysticImg,
    titleCenterImage: titleCenterMysticImg,
    titleRightSmallImage: titleRightMysticImg,
    titleLeftSmallImage: titleLeftMysticImg,
    borderOffset: -14,
    titleYOffset: -15,
    titleTextSize: 30,
    titleOverlap: 50,
  },
  expedition: {
    cornerImage: cornerExpedition1Img,
    cornerVariants: [cornerExpedition1Img, cornerExpedition2Img],
    edgeImage: edgeExpeditionImg,
    titleRightImage: titleRightExpeditionImg,
    titleLeftImage: titleLeftExpeditionImg,
    titleCenterImage: titleCenterExpeditionImg,
    titleRightSmallImage: titleRightExpeditionImg,
    titleLeftSmallImage: titleLeftExpeditionImg,
    borderOffset: -16,
    borderSize: 256,
    titleYOffset: -27,
    titleTextOffset: -10,
    titleTextSize: 32,
    titleOverlap: 80,
  },
  expeditionSmall: {
    cornerImage: cornerExpeditionSmallImg,
    edgeImage: edgeExpeditionSmallImg,
    titleRightImage: titleRightExpeditionImg,
    titleLeftImage: titleLeftExpeditionImg,
    titleCenterImage: titleCenterExpeditionImg,
    titleRightSmallImage: titleRightExpeditionImg,
    titleLeftSmallImage: titleLeftExpeditionImg,
    borderOffset: -20,
    titleYOffset: -27,
    titleTextOffset: -10,
    titleTextSize: 32,
    titleOverlap: 80,
  },
  jadeDragon: {
    cornerImage: cornerJadeDragon1Img,
    cornerVariants: [cornerJadeDragon2Img, cornerJadeDragon3Img],
    fixedCorners: { topLeft: cornerJadeDragon1Img },
    edgeImage: edgeJadeDragonImg,
    titleRightImage: titleRightJadeDragonImg,
    titleLeftImage: titleLeftJadeDragonImg,
    titleCenterImage: titleCenterJadeDragonImg,
    titleRightSmallImage: titleRightJadeDragonImg,
    titleLeftSmallImage: titleLeftJadeDragonImg,
    borderOffset: -35,
    borderSize: 256,
    titleYOffset: -20,
    titleSize: 90,
    darkTitle: true,
  },
};
