import {
  combineParts,
  exportLegacy,
  isTranslationFile,
  isTranslationMetadata,
  validateLegacy,
  validateTranslationFile,
  validateTranslationMetadata,
  parseTranslationPart,
  type LegacyTranslations,
  type TranslationMetadata,
} from '../../shared/translations/format';

// The manifest's part list determines what is loaded. Metadata stays out of normal language loading.
const files = import.meta.glob<{ default: unknown }>('../translations/*.json');

async function read(name: string): Promise<unknown> {
  if (!/^[A-Za-z0-9.-]+\.json$/.test(name)) throw new Error('Invalid translation filename');
  const loader = files[`../translations/${name}`];
  if (!loader) throw new Error(`Translation file is missing: ${name}`);
  return (await loader()).default;
}

export async function loadTranslationFile(language: string): Promise<unknown> {
  const value = await read(`${language}.json`);
  if (!isTranslationFile(value)) return value;
  const root = validateTranslationFile(value);
  const parts = await Promise.all(
    (root.parts ?? []).map(async (name) => {
      if (parseTranslationPart(name)?.stem !== language)
        throw new Error('Translation part belongs to another language');
      return validateTranslationFile(await read(name));
    }),
  );
  return combineParts(root, parts);
}

export async function loadTranslationMetadata(): Promise<TranslationMetadata | undefined> {
  if (!files['../translations/metadata.json']) return undefined;
  const root = validateTranslationMetadata(await read('metadata.json'));
  const parts = await Promise.all(
    (root.parts ?? []).map(async (name) => {
      if (parseTranslationPart(name)?.stem !== 'metadata') throw new Error('Invalid metadata part');
      return validateTranslationMetadata(await read(name));
    }),
  );
  return combineParts(root, parts);
}

export async function loadTranslationTemplate(): Promise<LegacyTranslations> {
  const metadata = await loadTranslationMetadata();
  return metadata ? exportLegacy(metadata) : validateLegacy(await read('template.json'));
}

/** Community downloads retain the original category/object/field structure. */
export async function exportTranslationFile(language: string): Promise<LegacyTranslations> {
  const value = await loadTranslationFile(language);
  if (!isTranslationFile(value)) return validateLegacy(value);
  const metadata = await loadTranslationMetadata();
  if (!metadata || !isTranslationMetadata(metadata))
    throw new Error('Translation metadata is missing');
  return exportLegacy(metadata, value);
}
