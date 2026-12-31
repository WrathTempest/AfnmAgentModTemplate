import React from 'react';
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';

/** Any `{name}` left standing in a translated sentence. */
const PLACEHOLDER = /(\{[a-zA-Z][a-zA-Z0-9]*\})/g;

/**
 * One sentence with drawn pieces standing inside it, such as a row of stars.
 *
 * Stars are a picture, so the sentence around them has to be translated whole and the picture
 * dropped into the gap afterwards. Handing a translator "{opponent} made" and "working in
 * {harmony}" as two separate strings gives them two half sentences they cannot reorder, and
 * word order is the first thing that moves between languages.
 *
 * `text` is the already translated sentence, and every placeholder named in `parts` is replaced
 * by the node given for it. The row is laid out rather than run inline so a drawn part sits on
 * the middle of the words either side of it, whatever height it happens to be: a star is a
 * different shape from a letter and sitting it on the text baseline leaves it riding high.
 * Spaces are held as written so the words either side of a part keep their gap.
 */
export const StarSentence: React.FC<{
  /** The translated sentence, still carrying the placeholders named in `parts`. */
  text: string;
  /** What to draw in place of each placeholder, keyed by placeholder name. */
  parts: Record<string, React.ReactNode>;
  sx?: SxProps<Theme>;
  style?: React.CSSProperties;
}> = ({ text, parts, sx, style }) => (
  <Box
    style={style}
    sx={[
      {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {text.split(PLACEHOLDER).map((piece, index) => {
      const node = piece.startsWith('{') ? parts[piece.slice(1, -1)] : undefined;
      if (node === undefined) {
        return (
          // lineHeight 1 pulls the box in to the letters themselves. Left at the inherited
          // line height, half the leading sits under the text and the row centres on that
          // rather than on the words, which reads as the stars riding above the line.
          <span key={index} style={{ whiteSpace: 'pre-wrap', lineHeight: 1 }}>
            {piece}
          </span>
        );
      }
      return (
        <Box key={index} sx={{ display: 'flex', alignItems: 'center' }}>
          {node}
        </Box>
      );
    })}
  </Box>
);
