/**
 * Renk paleti — ham (palette) ve anlamsal (colors) katmanlar ayrı tutulur, HER
 * İKİSİ de açık/koyu tema için ayrı ayrı tanımlanır. Bileşenler `palette.*`'a
 * doğrudan erişmez; her zaman `useThemeColors()` (bkz. context/ThemeContext.tsx)
 * üzerinden aktif temanın `colors.*` nesnesini tüketir — STATIK `import { colors }`
 * YOK, çünkü o zaman tema değişince stiller güncellenmez.
 *
 * Tasarım yönü ("Ćilim", Kasım 2026): serin nötr kâğıt + çivit laciverdi
 * metin, üzerine Pirot kilimlerinden alınmış DOYGUN düz renk blokları (yeşil,
 * kırmızı, çivit, mürdüm, aşı sarısı). Krem zemin + serif başlık dönemi bitti.
 * Degrade (gradient) YOK: renk düz blok ve kilim motifi olarak kullanılır.
 */

export const lightPalette = {
  // Kilim laciverdi: metin saf siyah değil, dokumadaki koyu çivit.
  ink: '#14172B', // birincil metin, başlıklar
  charcoal: '#262A45', // ikincil koyu yüzey
  stone600: '#565A70', // ikincil metin
  stone400: '#8E92A3', // placeholder / üçüncül metin
  stone300: '#C3C6D2', // güçlü kenarlık, nötr "eşik" (ledge)
  stone200: '#DDDFE7', // varsayılan kenarlık
  stone100: '#E9EAF0', // ikincil yüzey (gruplu liste, chip zemini)

  bone: '#F3F4F7', // birincil zemin: serin, nötr kâğıt (krem DEĞİL)
  surface: '#FFFFFF',
  white: '#FFFFFF',

  // Marka yeşili: "doğru / ilerleme". Kilimdeki yeşil, canlı ama neon değil.
  emerald700: '#0A5740', // basılı hâl + dolu butonun eşiği
  emerald600: '#0F7355', // birincil marka rengi
  emerald400: '#3DB58B', // ters (inverse) zeminde okunur ton
  emerald100: '#DCEFE7', // yumuşak vurgu zemini

  // Kilim ailesi: ünite/kategori renkleri. Doygun, düz bloklar.
  clay: '#C2452D', // kilim kırmızısı
  slateBlue: '#2F4A8A', // çivit mavisi
  wine: '#7B2D52', // mürdüm
  brass: '#B97A0E', // aşı sarısı: seri, ödül

  rust: '#C0352B', // hata
} as const;

// Koyu tema (2 Aralık): sahibin isteğiyle Dersler yolunun mavimsi koyu grisi
// bütün uygulamaya yayıldı. Zemin #131F24; kart ve kontroller aynı ailede,
// birer basamak açık. (28 Kasım'daki tam nötr siyah rampanın yerine.)
export const darkPalette = {
  ink: '#131F24', // birincil zemin
  charcoal: '#1A2A31',
  stone600: '#A3B1B8', // ikincil metin
  stone400: '#6F8089', // placeholder / eksen
  stone300: '#3C4D55', // güçlü kenarlık
  stone200: '#2C3B42', // kontrol kenarlığı / ayırıcı
  stone100: '#22313A', // ikincil yüzey (kart içindeki chip/açılır kutu)

  bone: '#F4F7F8', // birincil metin
  surface: '#1A2A31', // kartlar
  white: '#FFFFFF',

  emerald700: '#009966', // dolu butonun eşiği (yüzden koyu)
  emerald600: '#00BC7D', // birincil marka
  emerald400: '#007A55',
  emerald100: 'rgba(0, 188, 125, 0.10)', // referanstaki yeşil hap zemini

  clay: '#DD6A4B',
  slateBlue: '#6C89D6',
  wine: '#B4608C',
  brass: '#D9A23A',

  rust: '#FF6467',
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
      onAccent: isDark ? darkNeutral : palette.white,
      link: palette.emerald600,
    },
    brand: {
      primary: palette.emerald600,
      primaryPressed: palette.emerald700,
      /** Dolu butonun alt eşiği (ledge): yüzün bir ton koyusu. */
      primaryLedge: palette.emerald700,
      secondary: palette.brass,
      secondaryPressed: isDark ? '#A87A22' : '#8F5D08',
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
      errorPressed: isDark ? '#C9363C' : '#962119',
      /** Geri bildirim panellerinin yumuşak zemini. */
      successSoft: palette.emerald100,
      errorSoft: isDark ? 'rgba(255, 100, 103, 0.12)' : '#F8E1DE',
    },
    border: {
      subtle: isDark ? 'rgba(250, 250, 250, 0.09)' : 'rgba(20, 23, 43, 0.08)',
      default: palette.stone200,
      strong: palette.stone300,
      /**
       * Sayfa zeminindeki kartın dış çizgisi. Koyu temada çizgi yok: kart
       * zeminden yalnızca tonuyla ayrılır (sahibin referansı, 28 Kasım). Kartın
       * İÇİNDEKİ kontroller (chip, kutu) `default`/`strong` kullanmaya devam eder.
       */
      card: isDark ? 'transparent' : palette.stone200,
      /** Basılabilen nötr yüzeylerin (şık, kutucuk, kart) alt eşiği. */
      ledge: isDark ? '#2A3A42' : palette.stone300,
      glass: isDark ? 'rgba(26, 42, 49, 0.6)' : 'rgba(255, 255, 255, 0.6)',
      focus: palette.emerald600,
    },
    /**
     * Dersler yolu (2 Aralık, sahibin referansıyla birebir): koyu temada mavimsi
     * koyu gri zemin ve ona uyan kilitli durak / çizgi tonları; şerit üstünde
     * beyaz yazı (iki temada da). Yalnızca UnitsScreen ve components/path.
     */
    path: {
      // Koyu temada uygulamanın zeminiyle aynı (2 Aralık'tan beri bütün uygulama bu tonda).
      background: isDark ? darkNeutral : lightNeutral,
      locked: isDark ? '#37464F' : palette.stone300,
      lockedLedge: isDark ? '#2A363C' : palette.stone400,
      lockedIcon: isDark ? '#52656D' : palette.stone600,
      muted: isDark ? '#8A9AA3' : palette.stone600,
      onBanner: palette.white,
    },
    overlay: {
      glass: isDark ? 'rgba(19, 31, 36, 0.55)' : 'rgba(243, 244, 247, 0.55)',
      scrim: isDark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(20, 23, 43, 0.5)',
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
    /**
     * Liquid Glass yaklaşımı — YALNIZCA içeriğin üstünde yüzen işlevsel katman
     * (sekme çubuğu, sheet) için; içerik kartlarında kullanılmaz (HIG
     * materials.md). iOS'ta BlurView'ın üstüne `fill` biner; Android'de bulanıklık
     * pahalı ve platformun dilinde yok, orada `fillOpaque`'a yakın `fillAndroid`.
     * `highlight` camın üst kenarındaki ince ışık çizgisi.
     */
    glass: {
      fill: isDark ? 'rgba(26, 42, 49, 0.42)' : 'rgba(255, 255, 255, 0.48)',
      fillAndroid: isDark ? 'rgba(26, 42, 49, 0.97)' : 'rgba(255, 255, 255, 0.97)',
      fillOpaque: palette.surface,
      // Camın kenarı: içerikten ayrılan ince, aydınlık bir çizgi (malzemenin kalınlığı).
      border: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.9)',
      highlight: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 1)',
      /** Açık zeminde camın dış hattı: beyaz kenar beyaz içerikte kaybolmasın. */
      outline: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(20, 23, 43, 0.10)',
    },
  } as const;
}

export const lightColors = buildColors(lightPalette, false);
export const darkColors = buildColors(darkPalette, true);

export type Colors = typeof lightColors;
