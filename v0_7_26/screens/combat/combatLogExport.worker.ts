import type { Translatable } from '../../types/translatable';
import { t, setGlobalLanguage, setGlobalTranslations } from '../../util/translation';
import { setUseScientificNotation } from '../../util/formatNumber';
import { stripCombatLogTags } from '../../components/tooltip/tooltipTagExpander';

export type ExportRequest =
  | { language: string; translations: Readonly<Record<string, string>>; scientific: boolean }
  | { messages: Translatable[]; last: boolean };

const chunks: Blob[] = [];
self.onmessage = ({ data }: MessageEvent<ExportRequest>) => {
  if ('messages' in data) {
    const lines = data.messages.map((message) => stripCombatLogTags(t(message)));
    chunks.push(new Blob([chunks.length ? '\n' : '', lines.join('\n')]));
    if (data.last) {
      self.postMessage(new Blob(chunks, { type: 'text/plain;charset=utf-8' }));
      return;
    }
  } else {
    setGlobalLanguage(data.language);
    setGlobalTranslations(data.translations);
    setUseScientificNotation(data.scientific);
  }
  self.postMessage(null);
};
