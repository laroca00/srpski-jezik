/**
 * Renk paleti — ham (palette) ve anlamsal (colors) katmanlar ayrı tutulur, HER
 * İKİSİ de açık/koyu tema için ayrı ayrı tanımlanır. Bileşenler `palette.*`'a
 * doğrudan erişmez; her zaman `useThemeColors()` (bkz. context/ThemeContext.tsx)
 * üzerinden aktif temanın `colors.*` nesnesini tüketir — STATIK `import { colors }`
 * YOK, çünkü o zaman tema değişince stiller güncellenmez.
 *
 * Tasarım yönü: kömür grisi + kırık beyaz (bone) zemin üzerine TEK bir vurgu
 * rengi (derin zümrüt). Kategori/durum ayrımları için ikincil tonlar bile
 * pastel/neon değil, aynı "sofistike, az doygun" aileden — jenerik SaaS
 * paleti (slate-900 + indigo-600) veya oyuncu/pastel bir görünüm yerine
 * editoryal, bilinçli seçilmiş bir renk şeması hedefleniyor. Degrade (gradient)
 * YOK — her yüzey düz renk + gerektiğinde ince (hairline) kenarlık ile ayrışır.
 */

export const lightPalette = {
  // Kömür — soğuk lacivert/slate değil, sıcak nötr bir siyaha yakın ton.
  ink: '#1B1A17', // birincil metin, başlıklar
  charcoal: '#3A362F', // ikincil koyu yüzey (basılı buton, koyu chip)
  stone600: '#5C574C', // ikincil metin
  stone400: '#948C7C', // placeholder / üçüncül metin
  stone300: '#C9C0AD', // güçlü kenarlık
  stone200: '#E4DDCC', // varsayılan kenarlık
  stone100: '#EFE9DC', // ikincil yüzey (sekmeler, chip zemin)

  bone: '#F7F3EA', // birincil zemin — "kırık beyaz"
  surface: '#FFFFFF', // kartlar/yükseltilmiş yüzeyler — bone zeminden ayrışsın diye saf beyaz
  white: '#FFFFFF',

  // Tek marka vurgusu — derin, doygunluğu kısılmış zümrüt (parlak/neon yeşil değil).
  emerald700: '#0E3A2C', // pressed/hover
  emerald600: '#1C4B3A', // birincil marka rengi
  emerald400: '#3F8F6D', // koyu (inverse) zeminde okunması için daha açık ton
  emerald100: '#DEE6DD', // çok yumuşak vurgu zemini (odak halkası, başarı chip'i)

  // Kategori/ikincil vurgular — aynı "sofistike, matlaştırılmış" aileden, birbirinden
  // ayırt edilebilir ama asla pastel ya da neon değil. Her ikisinde de aynı: kendi
  // içinde yeterince koyu/doygun bir blok olarak kullanılıyorlar (üzerinde beyaz ikon).
  clay: '#9C5A3C', // toprak/terrakota
  slateBlue: '#47586B', // mat çelik mavisi
  wine: '#7A3B42', // koyu bordo
  brass: '#8A6D3A', // pirinç/eski altın — ikincil marka vurgusu (seri/streak vb.)

  rust: '#8C3A2E', // hata — canlı kırmızı değil, mat tuğla tonu
} as const;

export const darkPalette = {
  ink: '#121110', // birincil zemin (saf siyah değil, sıcak neredeyse-siyah)
  charcoal: '#1D1B17', // basılı buton / koyu chip
  stone600: '#A39C8A', // ikincil metin (koyu zemin üzerinde)
  stone400: '#6F6858', // placeholder
  stone300: '#3D392F', // güçlü kenarlık
  stone200: '#2A2721', // varsayılan kenarlık
  stone100: '#1C1A15', // ikincil yüzey

  bone: '#F3EFE6', // birincil metin (açık temada zemindi, burada metin)
  surface: '#1B1916', // kartlar — zemin ink'ten bir tık açık, ayrışsın diye
  white: '#FFFFFF',

  emerald700: '#0E3A2C',
  emerald600: '#4CA07C', // birincil marka — koyu zeminde okunsun diye açık tema/emerald400'den de açık
  emerald400: '#1C4B3A', // açık temadaki "on-inverse" rolünün tersi (bkz. brand.accentOnInverse)
  emerald100: 'rgba(76, 160, 124, 0.18)',

  clay: '#B06B45',
  slateBlue: '#5E7086',
  wine: '#914E58',
  brass: '#A88B4F',

  rust: '#C1584A',
} as const;

export type Palette = Record<keyof typeof lightPalette, string>;

function buildColors(palette: Palette, isDark: boolean) {
  // `palette.ink` HER ZAMAN koyu, `palette.bone` HER ZAMAN açık nötr tondur
  // (iki palette'te de). Hangisinin "zemin", hangisinin "metin" olduğu temaya
  // göre değişir — bu yüzden burada isDark'a göre birbirine karşı atanırlar.
  const darkNeutral = palette.ink;
  const lightNeutral = palette.bone;

  return {
    background: {
      primary: isDark ? darkNeutral : lightNeutral,
      secondary: palette.stone100,
      surface: palette.surface,
      /**
       * Ekranda öne çıkarılan TEK kart için (Ana Sayfa hero'su, "sıradaki ders"
       * kartı, sonuç paneli). Yumuşak marka tonu — açık temada soft yeşil, koyu
       * temada yarı saydam zümrüt.
       *
       * `inverse` yerine bunu kullan: `inverse` temayı TERSİNE çevirir, yani
       * koyu temada açık bir kart üretir. Tam ekran marka anları (Splash,
       * Onboarding) dışında bu istenen bir şey değil — normal bir ekranda ters
       * renkli kart, koyu temayı seçmiş kullanıcıya göz kamaştırıcı gelir.
       */
      feature: palette.emerald100,
      inverse: isDark ? lightNeutral : darkNeutral,
    },
    text: {
      primary: isDark ? lightNeutral : darkNeutral,
      secondary: palette.stone600,
      placeholder: palette.stone400,
      /** `background.inverse` yüzeyinde kullanılır (ör. hero panel) — temayla birlikte döner. */
      inverse: isDark ? darkNeutral : lightNeutral,
      /**
       * Marka/kategori renginde DOLU bir blok (buton, badge, kategori chip'i)
       * üzerindeki metin/ikon — bu bloklar her iki temada da kendi içinde
       * yeterince koyu/doygun olacak şekilde seçildi, bu yüzden bu sabit
       * (temayla dönmeyen) açık tondur. `text.inverse` ile KARIŞTIRMA: o
       * `background.inverse` yüzeyi için, bu ise düz renkli bloklar için.
       */
      onAccent: palette.white,
      link: palette.emerald600,
    },
    brand: {
      primary: palette.emerald600,
      primaryPressed: palette.emerald700,
      secondary: palette.brass,
      secondaryPressed: '#6C5427',
      accentLight: palette.emerald100,
      /**
       * `background.inverse` yüzeyinde (ör. Ana Sayfa hero paneli) kullanılan
       * vurgu — palette.emerald600 orada kontrastı düşük kalabilir, bu yüzden
       * her temada `background.inverse`'e göre ayrıca ayarlanmış bir ton.
       */
      accentOnInverse: palette.emerald400,
    },
    feedback: {
      success: palette.emerald600,
      successPressed: palette.emerald700,
      error: palette.rust,
      errorPressed: isDark ? '#8F3F34' : '#6B2C22',
    },
    border: {
      subtle: isDark ? 'rgba(243, 239, 230, 0.08)' : 'rgba(27, 26, 23, 0.08)',
      default: palette.stone200,
      strong: palette.stone300,
      glass: isDark ? 'rgba(27, 25, 22, 0.6)' : 'rgba(255, 255, 255, 0.6)',
      focus: palette.emerald600,
    },
    overlay: {
      glass: isDark ? 'rgba(18, 17, 16, 0.55)' : 'rgba(247, 243, 234, 0.55)',
      scrim: isDark ? 'rgba(0, 0, 0, 0.55)' : 'rgba(27, 26, 23, 0.45)',
    },
    /** `brand.secondary` (brass) ve `brand.primary` (emerald) dışında kalan,
     * decoratif çeşitlilik gereken tek yerlerde (ör. confetti) kullanılan
     * ek vurgular — her iki temada da kendi içinde kapalı bir blok olarak
     * kullanılıyorlar, sayfa zeminine göre ayarlanmaları gerekmiyor. */
    accent: {
      clay: palette.clay,
      slateBlue: palette.slateBlue,
      wine: palette.wine,
    },
  } as const;
}

export const lightColors = buildColors(lightPalette, false);
export const darkColors = buildColors(darkPalette, true);

export type Colors = typeof lightColors;
