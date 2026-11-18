import { useEffect, useState } from 'react';
import {
  getAllVocabulary,
  getVocabularyByCategory,
  getVocabularyByIds,
  searchVocabulary,
} from '@services/databaseService';
import type { VocabularyItem } from '@/types/vocabulary';

interface UseVocabularyParams {
  categoryId?: string;
  /**
   * Belirli kelimeler (ders içeriği gibi). Verildiğinde categoryId yok sayılır
   * ve sonuç BU SIRAYLA döner — sorgu sıra garantisi vermez, ders
   * kelimelerinin müfredattaki sırası korunmalı.
   */
  wordIds?: string[];
  /** Boş/whitespace ise yok sayılır; doluysa serbian/turkish/english üzerinde case-insensitive arama yapar. */
  searchQuery?: string;
}

interface UseVocabularyResult {
  items: VocabularyItem[];
  isLoading: boolean;
}

const EMPTY_ITEMS: VocabularyItem[] = [];

/** Kelime listesi çeker — kategoriye göre filtreler ve/veya arama yapar. */
export function useVocabulary({ categoryId, wordIds, searchQuery }: UseVocabularyParams = {}): UseVocabularyResult {
  const wordIdsKey = wordIds?.join(",") ?? "";
  // Yükleniyor durumu, son yüklenen listenin sorgu anahtarından türetilir;
  // effect içinde senkron setState yapılmaz (React Compiler).
  const queryKey = `${categoryId ?? ''}|${searchQuery?.trim() ?? ''}|${wordIdsKey}`;
  const [loaded, setLoaded] = useState<{ key: string; items: VocabularyItem[] } | null>(null);
  const isLoading = loaded?.key !== queryKey;
  const items = loaded && !isLoading ? loaded.items : EMPTY_ITEMS;

  useEffect(() => {
    let cancelled = false;

    const trimmedQuery = searchQuery?.trim();

    (async () => {
      if (wordIds && wordIds.length > 0) {
        const results = await getVocabularyByIds(wordIds);
        if (cancelled) return;
        // Sorgu sırayı korumaz; istenen sırayı burada geri kuruyoruz.
        const byId = new Map(results.map((word) => [word.id, word]));
        setLoaded({ key: queryKey, items: wordIds.map((id) => byId.get(id)).filter((item): item is VocabularyItem => item !== undefined) });
        return;
      }

      const results = trimmedQuery
        ? await searchVocabulary(trimmedQuery)
        : categoryId
          ? await getVocabularyByCategory(categoryId)
          : await getAllVocabulary();

      if (cancelled) return;
      setLoaded({ key: queryKey, items: results });
    })();

    return () => {
      cancelled = true;
    };
  // wordIds bir dizi: referansı her render değişebileceği için kimliğe göre
  // değil İÇERİĞİNE göre (wordIdsKey) karşılaştırılır, yoksa sonsuz yeniden
  // sorgu olur. Bu yüzden wordIds bilinçli olarak bağımlılık listesinde yok.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  return { items, isLoading };
}
