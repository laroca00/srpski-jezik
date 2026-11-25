import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useGamificationContext } from '@context/GamificationContext';
import { getInbox, markInboxSeen, type InboxSnapshot } from '@services/inboxService';

const EMPTY: InboxSnapshot = { items: [], unread: 0, reminderEnabled: false };

/**
 * Bildirim kutusu: ekrana her dönüşte ve veri değişince (ders, quiz, başarım)
 * tazelenir. Saat render'da değil yükleme anında okunur.
 */
export function useInbox() {
  const { dataVersion } = useGamificationContext();
  const [snapshot, setSnapshot] = useState<InboxSnapshot>(EMPTY);

  const refresh = useCallback(() => {
    getInbox(new Date())
      .then(setSnapshot)
      .catch((error) => console.warn('[Inbox] okunamadı:', error));
  }, []);

  useFocusEffect(refresh);
  // Ders/quiz bitince Ana Sayfa odakta kalsa da kutu güncellensin (dataVersion artar).
  useEffect(() => {
    refresh();
  }, [refresh, dataVersion]);

  /** Kutu açıldığında: hepsi okundu, zildeki nokta söner. */
  const markSeen = useCallback(() => {
    setSnapshot((current) => ({ ...current, unread: 0 }));
    markInboxSeen(new Date()).catch((error) => console.warn('[Inbox] kaydedilemedi:', error));
  }, []);

  return { ...snapshot, refresh, markSeen };
}
