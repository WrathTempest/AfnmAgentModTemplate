import { t, evaluatePluralExpression } from '../../util/translation';
import { elementToTint, type TechniqueElement } from '../../types/element';

const textShadow =
  'textShadow: -1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;';

function resolveTaggedPlurals(tooltip: string): string {
  // Evaluate plural selectors before converting <num> tags to HTML. Some
  // translated templates wrap the selector value in <num>, and converting it
  // first would pass a <span> to the numeric plural parser.
  return tooltip.replace(/\[\[([^\]]+)\]\]/g, (_match, expr: string) => {
    const firstPipe = expr.indexOf('|');
    if (firstPipe === -1) return evaluatePluralExpression(expr);

    const valuePart = expr.substring(0, firstPipe).trim();
    const numericTagMatch = valuePart.match(
      /^(?:<num>(.*?)<\/num>|<span class="tooltip-num">(.*?)<\/span>)$/s,
    );
    const numericValue = numericTagMatch?.[1] ?? numericTagMatch?.[2];
    const normalizedExpr =
      numericValue === undefined ? expr : expr.replace(valuePart, numericValue);
    return evaluatePluralExpression(normalizedExpr);
  });
}

export const expandTooltipTags = (tooltip: string, school?: TechniqueElement): string => {
  tooltip = resolveTaggedPlurals(tooltip);
  tooltip = tooltip.replaceAll('<num>', `<span class="tooltip-num">`);
  tooltip = tooltip.replaceAll('</num>', `</span>`);
  tooltip = tooltip.replaceAll('<shard>', `<span class="tooltip-shard">`);
  tooltip = tooltip.replaceAll('</shard>', `</span>`);
  tooltip = tooltip.replaceAll('<name>', `<span class="tooltip-name">`);
  tooltip = tooltip.replaceAll('</name>', `</span>`);
  tooltip = tooltip.replaceAll('<n>', `<span class="tooltip-name">`);
  tooltip = tooltip.replaceAll('</n>', `</span>`);

  tooltip = tooltip.replaceAll(
    '<item_effectiveness>',
    `<span style="color: orange; font-size: 60%; margin-left: -4px;">`,
  );
  tooltip = tooltip.replaceAll('</item_effectiveness>', `</span>`);
  tooltip = tooltip.replaceAll(
    '<charisma_scaling>',
    `<span style="color: orange; font-size: 60%; margin-left: -4px;">`,
  );
  tooltip = tooltip.replaceAll('</charisma_scaling>', `</span>`);

  // Location tag - purple/lavender color
  tooltip = tooltip.replaceAll('<loc>', `<span style="color: #e5bbfa; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</loc>', `</span>`);

  // Realm tag - golden/cream color
  tooltip = tooltip.replaceAll('<rlm>', `<span style="color: #ffe8a1; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</rlm>', `</span>`);

  // Buff tag - pink/magenta color
  tooltip = tooltip.replaceAll('<buf>', `<span style="color: #ffadfe; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</buf>', `</span>`);

  // Item tag - pink color
  tooltip = tooltip.replaceAll(
    '<itm>',
    `<span class="tooltip-item" style="color: #ff8cb8; ${textShadow}">`,
  );
  tooltip = tooltip.replaceAll('</itm>', `</span>`);

  // Character tag - green color
  tooltip = tooltip.replaceAll('<char>', `<span style="color: #a8ffb1; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</char>', `</span>`);

  // Element tag - teal color
  tooltip = tooltip.replaceAll(
    '<elem>',
    `<span style="color: ${school ? elementToTint[school] : '#a8ffeb'}; ${textShadow}">`,
  );
  tooltip = tooltip.replaceAll('</elem>', `</span>`);

  // Crafting/Harmony log colors
  // Gold - for gains, bonuses
  tooltip = tooltip.replaceAll('<gold>', `<span style="color: #ffd700; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</gold>', `</span>`);

  // Red - for losses, failures, penalties
  tooltip = tooltip.replaceAll('<red>', `<span style="color: #ff6347; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</red>', `</span>`);

  // Info - cyan/light blue for info
  tooltip = tooltip.replaceAll('<info>', `<span style="color: #00bfff; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</info>', `</span>`);

  // Success - lime green for success
  tooltip = tooltip.replaceAll('<success>', `<span style="color: #32cd32; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</success>', `</span>`);

  // Orange - for warnings, disruptions
  tooltip = tooltip.replaceAll('<orange>', `<span style="color: #ffa500; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</orange>', `</span>`);

  // Purple - for alchemical
  tooltip = tooltip.replaceAll('<purple>', `<span style="color: #9370db; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</purple>', `</span>`);

  // Goldenrod - for inscriptions
  tooltip = tooltip.replaceAll('<goldenrod>', `<span style="color: #daa520; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</goldenrod>', `</span>`);

  // Cyan - for gains, bonuses
  tooltip = tooltip.replaceAll('<cyan>', `<span style="color: #00ffff; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</cyan>', `</span>`);

  // Stability - olive color
  tooltip = tooltip.replaceAll('<stability>', `<span style="color: #baac11; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</stability>', `</span>`);

  // Stacks - peru/brown for buff stacks
  tooltip = tooltip.replaceAll('<stacks>', `<span style="color: #cd853f; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</stacks>', `</span>`);

  // Pool - violet color
  tooltip = tooltip.replaceAll('<pool>', `<span style="color: #c55ae8; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</pool>', `</span>`);

  // Toxicity - dark goldenrod
  tooltip = tooltip.replaceAll('<toxicity>', `<span style="color: #b8860b; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</toxicity>', `</span>`);

  // Heat - orange-red for forge
  tooltip = tooltip.replaceAll('<heat>', `<span style="color: #ff6b35; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</heat>', `</span>`);

  // Completion - green for completion
  tooltip = tooltip.replaceAll('<completion>', `<span style="color: #32cd32; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</completion>', `</span>`);

  // Perfection - cyan for perfection
  tooltip = tooltip.replaceAll('<perfection>', `<span style="color: #00ffff; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</perfection>', `</span>`);

  // Roll - cornsilk for rolls/checks
  tooltip = tooltip.replaceAll('<roll>', `<span style="color: #fff8dc; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</roll>', `</span>`);

  // Good - green for positive values/bonuses
  tooltip = tooltip.replaceAll('<good>', `<span style="color: #32cd32; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</good>', `</span>`);

  // Bad - red for negative values/penalties
  tooltip = tooltip.replaceAll('<bad>', `<span style="color: #ff6347; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</bad>', `</span>`);

  // Strikethrough - for acquired/unavailable entries
  tooltip = tooltip.replaceAll(
    '<strikethrough>',
    `<span style="text-decoration: line-through; opacity: 0.5;">`,
  );
  tooltip = tooltip.replaceAll('</strikethrough>', `</span>`);

  // Crafting technique types
  tooltip = tooltip.replaceAll('<fusion>', `<span style="color: lime; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</fusion>', `</span>`);
  tooltip = tooltip.replaceAll('<refine>', `<span style="color: cyan; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</refine>', `</span>`);
  tooltip = tooltip.replaceAll('<support>', `<span style="color: #eb34db; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</support>', `</span>`);
  tooltip = tooltip.replaceAll('<stabilize>', `<span style="color: orange; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</stabilize>', `</span>`);

  // Formation qi types
  tooltip = tooltip.replaceAll('<fist>', `<span style="color: #ffd700; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</fist>', `</span>`);
  tooltip = tooltip.replaceAll('<blood>', `<span style="color: #ff3636; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</blood>', `</span>`);
  tooltip = tooltip.replaceAll('<blossom>', `<span style="color: #ff63dd; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</blossom>', `</span>`);
  tooltip = tooltip.replaceAll('<cloud>', `<span style="color: #45d1d1; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</cloud>', `</span>`);
  tooltip = tooltip.replaceAll('<celestial>', `<span style="color: #FFFFFF; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</celestial>', `</span>`);
  tooltip = tooltip.replaceAll('<weapon>', `<span style="color: #99d1ff; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</weapon>', `</span>`);

  // Formation terminology - purple
  tooltip = tooltip.replaceAll('<fmtn>', `<span style="color: #e5a6ef; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</fmtn>', `</span>`);

  // Rarity tags
  tooltip = tooltip.replaceAll('<mundane>', `<span style="color: #5c945d; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</mundane>', `</span>`);
  tooltip = tooltip.replaceAll('<qitouched>', `<span style="color: #3899d1; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</qitouched>', `</span>`);
  tooltip = tooltip.replaceAll('<empowered>', `<span style="color: #c452e3; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</empowered>', `</span>`);
  tooltip = tooltip.replaceAll('<resplendent>', `<span style="color: #fc3040; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</resplendent>', `</span>`);
  tooltip = tooltip.replaceAll('<incandescent>', `<span style="color: #fff8b0; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</incandescent>', `</span>`);
  tooltip = tooltip.replaceAll('<transcendent>', `<span style="color: #bbfcf2; ${textShadow}">`);
  tooltip = tooltip.replaceAll('</transcendent>', `</span>`);

  // Muted/gray text for de-emphasized content
  tooltip = tooltip.replaceAll('<muted>', `<span style="color: #888888;">`);
  tooltip = tooltip.replaceAll('</muted>', `</span>`);

  // Custom color tag - supports <col=#xxxxxx>text</col> syntax
  tooltip = tooltip.replace(
    /<col=(#[0-9a-fA-F]{3,6})>/g,
    `<span style="color: $1; ${textShadow}">`,
  );
  tooltip = tooltip.replaceAll('</col>', `</span>`);

  tooltip = tooltip.replaceAll(
    '{or}',
    `<br/><b style="marginLeft: 20px" class="tooltip-keyword">${t('or')}</b><br/>`,
  );
  tooltip = tooltip.replaceAll(
    '{else}',
    `<br/><b style="marginLeft: 20px" class="tooltip-keyword">${t('else')}</b><br/>`,
  );

  return tooltip;
};

/**
 * Strips all custom markup tags from a combat log line, returning plain text suitable for export.
 */
export const stripCombatLogTags = (line: string): string => {
  line = resolveTaggedPlurals(line);
  // Replace {or} and {else} markers
  line = line.replaceAll('{or}', ' or ');
  line = line.replaceAll('{else}', ' else ');
  return line.replace(/<[^>]*>/g, '');
};
