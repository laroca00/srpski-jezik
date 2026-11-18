# Görsel dil

> Proje notlarından taşındı (18 Kasım 2026). Sayılar yazıldıkları tarihe aittir.

Not: Ćilim (14 Kasım) eski "Tasarım Prensipleri"ndeki gradient maddesinin yerini alır: degrade yok.

## Görsel Dil: "Ćilim" (14 Kasım 2026 yeniden tasarım)

Eski görünüm (krem zemin + Playfair serif + ince çerçeveli kartlar) her yapay zekâ üretimi arayüzün düştüğü kalıptı ve Sırpçayla hiçbir ilgisi yoktu. Yeni dil konudan türetildi: **Pirot kilimi** (düz, doygun renk blokları, basamaklı baklava motifi) ve **Kiril harflerinin kendisi**.

**Temel (tek yerde, `src/design/` + ortak bileşenler):**
- **Renk:** serin nötr kâğıt (`background.primary` #F3F4F7, krem değil), çivit laciverdi metin, beyaz yüzey. Marka yeşili = "doğru / ilerleme / birincil eylem". Aşı sarısı (`brand.secondary`) = seri ve ödül. Kilim ailesi (`accent.clay` kırmızı, `accent.slateBlue` çivit, `accent.wine` mürdüm) = ünite/kategori kimliği. Degrade yok.
- **`text.onAccent` temayla döner:** açık temada beyaz, koyu temada lacivert (koyu temanın vurgu renkleri parlak; üstünde beyaz okunmuyordu). Dolu renk bloğunun üstündeki metin/ikon HER ZAMAN `text.onAccent`.
- **Tipografi:** tek aile, Sofia Sans (Kiril için çizilmiş). Başlıklar dar ekstra kalın kesim (`fontFamily.display`, `textStyles.display` 42 / `heading1` 30): afiş gibi, büyük, sola yaslı. Gövde ve arayüz normal genişlik (400 / 600 / 700). `fontFamily.serifBold` eski adıyla duruyor ama artık dar kesim; yeni kodda `display`.
- **Eşik (ledge) = basılabilirlik.** `LedgePressable` (`components/common`): yüz, alttaki koyu eşiğin üstünde durur, basınca yayla çöker. Buton, quiz şıkkı, kelime kutucuğu, basılabilir büyük kart bunu kullanır. **Bilgi kartı düzdür** (`Card`: beyaz yüzey + 1px `border.default`, gölge yok). Kural: eşiği olana basılır.
- **`KilimBand`** (`components/KilimBand.tsx`): imza öğesi, basamaklı baklava şeridi. **Ekran başına en fazla bir kez** (öne çıkan kartın alt kenarı, kutlama, boş durum, splash). `tones` ile ünitenin rengine boyanır.
- **Büyük Kiril harf grafik olarak:** öne çıkan kartta ya da boş durumda, `fontFamily.display` ile dev (120-200px), düşük karşıtlıkla (zeminin bir ton koyusu/açığı) köşeden taşan tek harf (Ћ, Ж, Љ, Ш). Süs değil kimlik; ekran başına en fazla bir kez, kilim bandıyla aynı kartta kullanılmaz.
- **Köşe:** `radius.md` 12 (basılabilir), `lg` 16 (kart), `xl` 22 (öne çıkan kart).

**Yapma listesi (şablon kokusu):**
- Her başlığın üstüne küçük BÜYÜK HARFLİ, harf aralıklı etiket ("İLERLEMEN", "SIRADAKİ DERS") koyma. Etiket gerekiyorsa normal yazımla, `caption` + `semiBold`.
- Meta bilgiyi orta noktayla zincirleme ("A · B · C"); iki bilgi varsa ikinci satır ya da rozet.
- Aynı görünümde kart yığını (her şey aynı çerçeve, aynı yarıçap). Hiyerarşi: ekranda BİR dolu renkli öne çıkan blok, altında düz gruplar.
- Gölge, degrade, cam (blur) efekti; her bölüme giriş animasyonu. Hareket yalnızca kullanıcının eylemine cevap verir (basma, seçme, doğru/yanlış) ve bir de ekran başına tek "an" (kutlama, sayaç).
- `textTransform: 'uppercase'`, hardcoded hex, `flex: 1` dikey kartta (bkz. aşağıdaki tuzaklar).

**Öne çıkan blok artık dolu renk:** `background.feature` (soluk yeşil) yerine çoğu yerde `brand.primary` zeminli, `text.onAccent` yazılı dolu blok kullanılır (Ana Sayfa "devam et", sonuç ekranı başlığı). `feature` ikincil vurgu (seçili durum, ipucu kutusu) olarak kalır.

## Liste Ekranlarının Görsel Dili

Dersler (`UnitsScreen`) ekranındaki düzen referanstır ve `components/common/ListGroup.tsx` içinde yaşar. Yeni bir liste ekranı yazarken bu bileşenler kullanılır, düzen yeniden yazılmaz:

- `SectionHeader` — renkli 34px ikon kutusu + başlık + alt başlık + sağda sayaç, isteğe bağlı 4px ilerleme çubuğu.
- `ListGroup` — satırları TEK bir `background.secondary` yüzeyde toplar, aralarına ikon genişliği kadar içeriden başlayan ayırıcı koyar.
- `ListRow` — yuvarlak işaret (tamamlandı/kilitli) ya da renkli kare rozet (kategori) + başlık + meta + chevron.

**Öne çıkan kart için `background.feature`, `background.inverse` DEĞİL.** `inverse` temayı tersine çevirir: koyu temayı seçmiş kullanıcıya açık renkli, göz kamaştıran bir kart gösterir. `feature` (yumuşak marka tonu) temayı takip eder — açık temada soft yeşil, koyu temada yarı saydam zümrüt. Üzerinde `text.primary`/`text.secondary` ve vurgu için `brand.primary` kullanılır.

`inverse` yalnızca **tam ekran marka anlarında** kalır (Splash, Onboarding); orada ters yüzey bilinçli bir tercih.

**Ekran başına tek öne çıkan kart.** Üç dört vurgulu kart yan yana gelince hiyerarşi kayboluyor — Serbest çalışma ekranı bir ara bu hâle düşmüştü, gruplu listeye çevrildi.

**Bilinen tuzak — `flex: 1` dikey kartlarda:** `flex: 1` aslında `flexBasis: 0` demek. Yüksekliği içeriğe göre belirlenen bir `column` kabın içinde bu, bloğun yüksekliğini sıfırlar ve **içerik sessizce görünmez olur**. Ayarlar'daki "Günlük kelime hedefi" ve "Sırpça yazım" başlıkları tam olarak bu yüzden kayıptı. Dikey kartlarda `flexShrink: 1` (+ gerekiyorsa `flexGrow: 1`) kullanılır.

**Tab bar içeriği kesiyor.** Alt sekme çubuğu ekranların üstüne biniyor; kaydırılan her ekran `useBottomTabBarHeight()` ile alt boşluk eklemeli. Ana Sayfa'nın son iki butonu bir süre bu yüzden görünmüyordu.

## Tema (dark/light)

Aktif tema `context/ThemeContext.tsx` üzerinden dağıtılır: bileşenler `useDesignTokens()` ile renk token'ı okur, `design/colors.ts` iki paleti (light/dark) tanımlar. Hardcoded hex yok — 38 dosyanın tamamı token üzerinden boyanır. Tercih settings tablosunda saklanır, yani uygulama kapansa da korunur.

**Native katman (29 Eylül'de düzeltildi):** `app.json` artık `"userInterfaceStyle": "automatic"` ve `expo-system-ui` kurulu. Eskiden `light` sabitti: Android'de `useColorScheme()` hep light dönüyor, Ayarlar'daki **"Sistem" seçeneği telefonun koyu temasını hiç izlemiyordu**. `ThemeProvider` ayrıca seçilen temaya göre durum çubuğu ikon rengini (`expo-status-bar`; açık temada saat/pil beyaz kalıp görünmüyordu) ve kök pencere zeminini (`SystemUI.setBackgroundColorAsync`) ayarlar.

**Büyük harf:** `textTransform: 'uppercase'` KULLANILMAZ — RN onu telefonun diline göre çevirir (İngilizce telefonda Türkçe arayüz "PROFIL", Türkçe telefonda İngilizce arayüz "SETTİNGS"). Yerine `<UpperText>` (`components/common/UpperText.tsx`, `utils/localize.toUpper`) uygulamanın diline göre çevirir.

## Tasarım Prensipleri

1. **Minimalizm önce gelir.** Her ekranda tek bir net odak noktası olmalı. Gereksiz UI elemanı ekleme.
2. **Gradient anlamlı kullanılır.** Marka rengi geçişleri (örn. ders ilerlemesi, doğru/yanlış geri bildirimi) için — rastgele arka plan süslemesi değil.
3. **Animasyon fiziksel hissettirmeli.** Spring tabanlı geçişler (Reanimated), lineer ease değil. Her etkileşimde (buton basma, kart çevirme, doğru cevap) somut bir mikro-animasyon.
4. **Tipografi hiyerarşisi net olmalı.** Sistem fontu yerine tek bir özenli font ailesi (örn. Inter, Manrope) — max 3 ağırlık kullan.
5. **Karanlık/aydınlık tema baştan düşünülmeli.** Tüm renkler token olarak tanımlanır, hardcoded hex yok.
6. **Erişilebilirlik ihmal edilmez.** Kontrast oranları, dokunma alanı boyutları (min 44x44), VoiceOver/TalkBack uyumu.
7. **Her ekran telefon genişliğinde test edilir.** Yatay taşma yok, güvenli alan (safe area) her zaman hesaba katılır.

## Kiril metin fontu (18 Kasım 2026)

Sofia Sans küçük Kiril harfleri **Bulgar biçimiyle** çiziyor: "Здраво" ekranda "3gpaßo" gibi görünüyordu (д → g, в → ß). Sırpça öğrenen biri standart biçimi görmeli. Kiril içerebilen her metin `Text` yerine `ScriptText` (`components/common/ScriptText.tsx`) ile yazılır: içerikte Kiril varsa aynı ağırlıktaki Inter'e geçer (`design/typography.ts` → `cyrillicFamily`). `SerbianText` bunu zaten kullanır. Büyük harfler iki fontta da standart, bu yüzden köşeden taşan dev harf (Ћ, Ж) Sofia Sans Condensed'de kalabilir.

## Apple HIG katmanı (18 Kasım 2026)

Kullanıcı isteğiyle tasarım Apple'ın Human Interface Guidelines'ına göre de denetleniyor (`apple-design` skill'i).

- **Liquid Glass yalnızca yüzen işlevsel katmanda:** sekme çubuğu (yüzen kapsül, `TabBar.tsx`) ve ileride sheet'ler. İçerik kartlarına, liste satırlarına, arka plana cam konmaz. Ćilim'deki "cam efekti yok" kuralı içerik katmanı için geçerli kalır. iOS'ta `expo-blur`, Android'de neredeyse opak dolgu (`colors.glass.fillAndroid`); iOS "Saydamlığı azalt" açıksa opak.
- **Daha çok sayfa, daha az uzun ekran:** Ayarlar iOS Ayarlar düzeninde; kök liste her bölümün değerini gösterir, her bölüm kendi sayfası (`SettingsStackNavigator`). Yeni bir uzun ekranda önce "bu bir alt sayfa mı" diye sorulur.
- **Dokunsal geri bildirim:** `services/haptics.ts`. Sekme değişimi (selection), eşikli yüzeye basma (light impact), cevap kontrolü (success/error). Olay başına bir kez, görselle aynı anda, asla tek geri bildirim değil.
