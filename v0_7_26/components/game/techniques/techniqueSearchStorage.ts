import { openDB, type DBSchema } from 'idb';

declare const __TECHNIQUE_SEARCH_BUILD__: string;

interface SearchDatabase extends DBSchema {
  languages: {
    key: string;
    value: { build: string; texts: Map<string, string> };
  };
}

export interface TechniqueSearchStorage {
  load(): Promise<Map<string, string> | undefined>;
  save(texts: Map<string, string>): Promise<void>;
}

export function techniqueSearchStorage(language: string): TechniqueSearchStorage | undefined {
  if (typeof __TECHNIQUE_SEARCH_BUILD__ === 'undefined' || typeof indexedDB === 'undefined') return;
  const build = __TECHNIQUE_SEARCH_BUILD__;
  const open = () =>
    openDB<SearchDatabase>('technique-search', 1, {
      upgrade: (db) => db.createObjectStore('languages'),
    });
  return {
    async load() {
      const db = await open();
      try {
        const saved = await db.get('languages', language);
        if (saved?.build === build) return saved.texts;
      } finally {
        db.close();
      }
    },
    async save(texts) {
      const db = await open();
      try {
        await db.put('languages', { build, texts }, language);
      } finally {
        db.close();
      }
    },
  };
}
