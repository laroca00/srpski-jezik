import { useEffect, useState } from 'react';
import { getFeaturedUnlockedAchievement } from '@services/achievementService';
import { useGamificationContext } from '@context/GamificationContext';
import type { Achievement } from '@/types/achievement';

/**
 * Kullanıcının en son açtığı başarım; hiç yoksa null. Ana Sayfa'da liste grubunun bir satırı
 * (27 Kasım'a kadar ayrı yeşil bir şeritti, AchievementBanner).
 */
export function useFeaturedAchievement(): Achievement | null {
  const { pendingUnlock } = useGamificationContext();
  const [achievement, setAchievement] = useState<Achievement | null>(null);

  // `pendingUnlock` bağımlılığı: yeni bir başarım açıldığında (ve kutlama
  // kapandığında) satır anında güncellensin, Ana Sayfa mount'ta kalsa bile.
  useEffect(() => {
    getFeaturedUnlockedAchievement().then(setAchievement);
  }, [pendingUnlock]);

  return achievement;
}
