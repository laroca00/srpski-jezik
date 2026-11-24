import { getDatabase } from './databaseService';

// Kelime defteri: öğrencinin yer işaretine eklediği kelimeler (şema v6, saved_words).

/** En son eklenen önce. */
export async function getSavedWordIds(): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ word_id: string }>('SELECT word_id FROM saved_words ORDER BY saved_at DESC');
  return rows.map((row) => row.word_id);
}

export async function isWordSaved(wordId: string): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ word_id: string }>('SELECT word_id FROM saved_words WHERE word_id = ?', wordId);
  return row !== null;
}

export async function setWordSaved(wordId: string, saved: boolean): Promise<void> {
  const db = await getDatabase();
  if (saved) {
    await db.runAsync('INSERT OR REPLACE INTO saved_words (word_id, saved_at) VALUES (?, ?)', wordId, Date.now());
  } else {
    await db.runAsync('DELETE FROM saved_words WHERE word_id = ?', wordId);
  }
}
