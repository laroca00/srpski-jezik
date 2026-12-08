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

## İstatistik halka grafiği (20 Kasım 2026, issue #6)

`components/stats/WordDonut.tsx`: İstatistik ekranında bilinen / öğreniliyor / yeni kelime dağılımı. Eski "Bilinen kelime" ve "Öğreniliyor" kutucuklarının yerini aldı (aynı veri, `useStatistics`); quiz kutucukları Pro'da kalıyor. Hesap ve geometri saf olarak `utils/donut.ts`'te, testli.

- **Çizim:** her dilim halkanın orta çizgisinde kalın bir yay (`stroke`, `strokeLinecap="round"`). Yuvarlak uç yayın iki ucundan kalınlığın yarısı kadar taştığı için yay o pay + 4px boşluk kadar kısaltılır. Tek dolu dilim (%100) boşluksuz tam halka; veri yoksa nötr iz.
- **Küçük dilim tuzağı:** %1'lik dilim uç payından kısaydı, komşusunun ucunun altında kalıyordu (3 / 10 / 469 önizlemesinde iki nokta üst üste). `layoutSlices` dolu her dilime en az bir uç + boşluk kadar açı verir, farkı büyük dilimlerden alır; yalnızca görünüm, yüzdeler değişmez.
- **Düz uç (23 Kasım):** en az uç payı da yetmedi — 5 / 15 / 962'de küçük dilimler uç + boşluk kadar açı alınca yay kısmı sıfıra iniyor, iki yuvarlak nokta gibi okunuyordu. Karar: herhangi bir dolu dilim yuvarlak uçlarla en az bir kalınlık boyu düz kısım gösteremiyorsa (yay < 2 × kalınlık + boşluk) **bütün halka düz uçla** (`strokeLinecap="butt"`, `ringCap`) çizilir; o zaman en küçük dilim `MIN_FLAT_ARC_PX` (8px) + boşluk alır, nokta hiç çizilmez. Karışık uç kullanılmadı (halka tek biçimde okunsun). Yeterince büyük dilimlerde yuvarlak uç aynen kalır.
- **Tek etiket yazılmaz:** yalnızca bir dilime sayı sığıyorsa hiçbirine yazılmaz. 962 tek başına halkanın dibinde, ortadaki 982'nin altında yanlış yere konmuş bir başlık gibi duruyordu; sayılar lejantta zaten var.
- **Yüzdeler en büyük kalan yöntemiyle** yuvarlanır, toplam hep 100 (düz `Math.round` 33+33+33 = 99 verirdi; erişilebilirlik özetinde göze batar).
- **Renk:** bilinen = `brand.primary` (ilerleme), öğreniliyor = `accent.slateBlue`, yeni = `border.strong` (halkanın izi gibi; üçüncü bir vurgu yok). dataviz doğrulayıcısı iki tonu "lightness band / chroma" ölçütünde FAIL veriyor (marka tonları o banda göre seçilmedi), CVD ayrımı iki temada geçiyor (ΔE ≥ 15.8); nötr iz düşük kontrastlı. Telafi: lejantta her dilimin adı + sayısı + yüzdesi, dilim üstünde sayı (sığıyorsa), ekran okuyucuya tek cümle özet. Anlam renge bağlı değil.
- Dilim üstündeki sayı metin token'ıyla (`text.onAccent` dolu dilimde, `text.primary` nötr izde), seri rengiyle değil.
- Ćilim: düz `background.secondary` yüzey, gölge/degrade/giriş animasyonu yok; ekranın tek dolu bloğu hâlâ seviye paneli.
- Cihazda görülmedi; geometri tarayıcıda SVG olarak iki temada ve uç durumlarda (boş, %100, 1/1/480, 241/241/0) kontrol edildi. 23 Kasım düz uç değişikliği yalnızca testle (5 / 15 / 962 ekrandaki geometriyle); cihazda bakılmadı.

## Cevap paneli (20 Kasım 2026)

`components/quiz/CheckFooter.tsx`, her soru tipinin "Kontrol Et" sonrası paneli. Eski hâl Duolingo kalıbıydı: panelin tamamı yarı saydam yeşil/pembe, 2px renkli üst kenar, renkli "Devam", yuvarlak rozette tik/çarpı; yanlışta **doğru cevap kırmızıyla** yazılıyordu (öğrencinin aklında kalacak biçim hata renginde) ve başlık "Doğru cevap:" etiketiydi, cevabın kendisi altında küçük.

- **Sakin karar:** zemin `background.surface` + üstte ince çizgi; durum rengi yalnızca işarette ve tek kelimelik başlıkta (Doğru / Yanlış / Neredeyse, ünlemsiz). "Devam" her iki durumda marka yeşili `Button`: ilerleme eylemi, ceza değil.
- **An:** doğru biçim panelin en büyük yazısı (heading1), **ana metin renginde**; 20 karakteri aşan çözüm (cümle) heading2. Yanlışta öğrencinin kendi cevabı (`ExerciseFeedback.given`) hemen üstünde soluk ve üstü çizili: ikisi alt alta karşılaştırılır. Atlamada (boş cevap) gösterilmez.
- **İmza:** `KilimMark` (`utils/kilimMark.ts`), 7×7 kilim ızgarasında iç içe baklava; yanlışta ortadan dikey bölünmüş. İki durum şekille de ayrılır (renk körlüğü). Bir kez oynar: doğruda küçükten yerine oturur, yanlışta kısa yana sallanma; "hareketi azalt" açıksa oynamaz. Ekran okuyucudan gizli, anlamı başlık ve paneldeki tek özet etiket taşır.
- Panelde Kiril çıkabilen her metin `ScriptText` (Kiril sorusunun "Добро јутро = Dobro jutro" çözümü Sofia Sans'la "jympo" çiziliyordu).
- Doğru/yanlış sorusunun açıklaması "Doğrusu: …" ön ekini kaybetti: öğrenci doğru bildiğinde de gösteriliyor, "doğrusu" orada yanlış okunuyordu.

## Uygulama ikonu (24 Kasım)

Kilim baklavası ikonu (23 Kasım) sahibin isteğiyle bırakıldı. Yeni işaret: clay zemin üstünde kemik beyazı konuşma balonu, içinde mürekkep rengi "Ć" ve pirinç aksan. Balon "dil öğrenme"yi, Ć Latin Sırpçanın kendine özgü harfini taşır. `logo-designer` skill'iyle 6 yön → 5 birleşim → seçilen yönün rafinesi.

- Tek kaynak `scripts/generate-brand-assets.js` (`BUBBLE` / `LETTER` / `ACCENT` path'leri, 512'lik tuval, `MARK_VIEWBOX`). Değişiklik orada yapılır, `node scripts/generate-brand-assets.js` bütün boyutları yeniden üretir.
- Adaptive ön plan `scale 0.52`: en uzak nokta balon kuyruğunun ucu, merkeze 0.299 (güvenli alan yarıçapı 0.305). Kuyruk büyütülürse ölçek küçültülmeli.
- Tematik (mono) ikonda harf ve aksan balondan maskeyle oyulur.
- Splash zemini yeşil kaldı (`app.json` değişmedi, prebuild gerekmedi); işaret onun üstünde.
- Kilim dili uygulama içinde (KilimBand, KilimMark) duruyor; yalnızca ikon ve mağaza görselinden çıktı.

## Ana Sayfa hero'su (25 Kasım, sahibin referans görselinden)

Sahip ChatGPT'de üretilmiş bir referans görsel verdi; parlama (neon glow) olmadan aynısı istendi. Sırasıyla #64 → #68 denendi, son hâl:

- **Üst satır** düz zeminde: tarih + selam, sağda zil (Ayarlar > Hatırlatıcı'yı açar; bildirim noktası yok, arkasında bildirim yok). Ünite harfi karosu sahibin isteğiyle kalktı.
- **Kart** temaya göre (`heroLook`): koyu temada koyu yüzeyin ünite tonlu hali (`mixHex(darkColors.background.surface, tone, 0.16)`), vurgular ünite renginde; açık temada kartın kendisi ünite rengi, yazı/vurgu `text.onAccent`, düğme beyaz yüzlü ve yazısı ünite renginde. Açık temada önce koyu kart (sert), sonra beyaz tonlu kart (sol yarı bomboş beyaz) denendi; ikisi de sahibin geri bildirimiyle bırakıldı.
- **Yumuşak geçiş:** fotoğrafın sol ve alt kenarı `utils/color.easedFade` ile 8-10 duraklı kosinüs eğrili degradeyle kartın rengine erir (açık temada sol %62, koyu temada %80; alt %30). Koyu temada gece fotoğrafının göğü kart renginden koyu olduğu için geçiş gölge bandı gibi okunuyordu: orada fotoğraf daha çok yıkanır (kart rengi %40, ton %15) ve geçiş daha uzundur. İki duraklı doğrusal geçişte göz kenarı görüyordu. Fotoğraf çerçevenin 1 px içinde, kenar çizgisini örtmez.
- **Fotoğraf** sağ %60'ta, sağ kenara yaslı, kart yüksekliğinde (`data/landmarks.ts`, Wikimedia Commons, CC BY-SA ya da kamu malı, ünite sırasına göre döner). 26 Kasım'da sahibin isteğiyle eski Yugoslavya'nın tamamından 29 yapı eklendi, toplam 32 (47 ünitede hemen her ünite ayrı fotoğraf). Yeni fotoğraf: dikey 0,78 orana yapıya odaklı kırp, 720 px genişlik, JPEG kalite ~70 (~110 KB); fotoğraf kartın sağında durduğu ve sol yarısı karta eridiği için yapı kadrajın ortasında ya da sağında olmalı. Reklam, marka ya da tanınır yüz olan fotoğraf alınmaz. Sıra ünite sırasıdır, yeni fotoğraf sona eklenir. Atıf Ayarlar > Gizlilik ve yasal > Fotoğraf kaynakları'nda; yeni fotoğraf eklenince oraya kendiliğinden gelir (yazar adı Kiril olabileceği için `ScriptText`).
- **Degrade istisnası:** fotoğrafın sol ve alt kenarı kartın rengine `expo-linear-gradient` ile erir. Dekor değil, fotoğrafın kenarı; başka yerde degrade hâlâ yok.
- **Tuzaklar:** (1) `Image`'da `aspectRatio` + `top/bottom` birlikte kullanılınca Android görüntüyü dev boyutta çiziyor, yalnızca gökyüzü görünüyordu: boyut `onLayout`'tan açıkça verilir. (2) Referanstaki "çerçeveyi kıran" taşma denendi; gökyüzü olan gerçek fotoğrafta kartın üstünde kutu gibi kenar bıraktı, kaldırıldı (dekupe görsel olursa yeniden denenebilir). (3) Genex Kulesi fotoğrafı cephedeki reklam afişi (marka + gerçek kişi) yüzünden alınmadı.
- Sayaç ("Ünitede 0/4 ders") çubuğun üstünde ve kartın sol yarısında: sağda fotoğrafın aydınlık cephesine biniyordu.
- Haftalık hedefler kartında dart ikonu (`MaterialCommunityIcons` `bullseye-arrow`): başlıkta küçük, köşede büyük ve soluk.


## Kart ikonları (25 Kasım)

Sahibin isteği: haftalık hedefler kartındaki dart düzeni bütün bilgi kartlarına yayılsın. Ortak bileşen `components/common/CardIcon.tsx`:

- `CardTitle icon=…`: başlığın önünde 22 px `MaterialCommunityIcons`, marka renginde. Başlık metni çocuk olarak gelir (Label ya da kendi Text'i); yazı stili çocukta kalır, `style` yalnızca satırın boşluğu için.
- `CardMark icon=…`: sağ altta 128 px, opaklık 0.1, alt kenardan biraz taşar (kısa kartta tepeye yapışmasın). Kart `overflow: 'hidden'` olmalı. İkondan kısa kartlarda `size={88}`.
- Nerede: Ana Sayfa (hedefler, günün kelimesi, Biliyor muydun, İlerlemen, günlük hedef yalnızca köşe), İlerleme (tekrar, karışanlar, hata defteri), Seri (dondurma, eşik, kurallar). İstatistik bölümleri, haftalık özet, kelime sayfası ve ilgili kelimelerde yalnızca başlık ikonu: bunlar kart değil liste başlığı.
- Dilbilgisi ekranlarının konu başlıklarına ikon konmadı: ders içeriğinde her başlığa ikon kalabalık yapar.

## unslop cilası (27 Kasım)

`unslop` skill'iyle bütün uygulama denetlendi: hafif izli bulundu (emoji, BÜYÜK HARF, kalın başlık, döngü animasyonu yok), cilalama modunda yalnızca bulunanlar düzeltildi. Sahibin seçtikleri:

- **Selam Sırpça:** Ana Sayfa'nın üst satırı `utils/greeting.serbianGreeting` (Dobro jutro 5-10, Dobar dan 10-18, Dobro veče diğer saatler; "Laku noć" veda sözü olduğu için selam olarak kullanılmaz). Arayüz dilinden bağımsız, yazım tercihine göre Kiril; `ScriptText`. `t.format.greeting` kaldırıldı.
- **Ana Sayfa yığını:** günlük hedef kartı ve yeşil başarım şeridi (`AchievementBanner`, silindi) tekrar/özet/istatistik liste grubuna satır olarak girdi; başarım verisi `hooks/useFeaturedAchievement`. Günlük hedefin alt satırı "Bugün X / Y kelime": eskiden "Toplam 0 / 1653 kelime biliniyor" diyordu, hemen altındaki İlerlemen kartı başka bir ölçüyle (bilinen + güveni yüksek) "6 kelime" gösteriyordu.
- **Filigranlar Ana Sayfa'dan kalktı:** `CardMark` metnin altına giriyordu (takvim Kiril cümlenin, bayrak sayının arkasında). İlerleme ve Seri ekranlarında duruyor; başlık ikonu (`CardTitle`) her yerde kaldı.
- **Hero:** düğmede tek ikon (▶; → kalktı). Açık temada mavi gökyüzü ünite renginin altında mora çalıyordu: fotoğrafa ünite tonu (`photoTone` 26), yıkama 66, geçiş %70. Dalga çizgileri ve "Sıradaki ders" noktası sahibin tercihiyle kaldı.
- **Metin:** arayüzde ünlem yok (TR 11, EN 11 metin); Sırpça örnekler ve ders diyalogları dilin kendisi, dokunulmadı.
- **Yazı:** büyük harf döneminden kalan 0.4-0.8 harf aralığı sıfırlandı; 10-11 px yazılar `fontSize.micro` (13). Sofia Sans'ta `tabular-nums` rakamları açıyor ("7 5 3 XP"): hizalı sütun olmayan yerde kullanılmaz.
- **Seçiciler:** `ScriptToggle` tema seçicisiyle (`SegmentOption`) aynı biçimde; "İkisi birden" örneği alt alta (tek satırda kesiliyordu). `SegmentOption` en az 44 px yüksek.

## Koyu tema: grafit denendi, geri alındı (27 Kasım)

Lacivert koyu tema yerine unslop referansının tam nötr grafit rampası (#161616 zemin, #1A1A1A kart, yeşil dolgular nötr) denendi (#93, #94). Sahip cihazda bakınca eskisini daha güzel buldu, iki PR geri alındı; koyu tema gece laciverdi (#0E1020 / #1A1D33) ve yeşil seçili dolgularla kalıyor. Aynı fikir tekrar önerilmeden önce sahibe sorulur.

## Kelime sayfasında görünüş eşi (29 Kasım)

Fiil sayfasının dilbilgisi kartında, geçmiş zaman satırının altında "Görünüş eşi" alt başlığı, eşin kutucuğu ve tek satırlık açıklama (`components/lessons/AspectPartner.tsx`). Kutucuk "Aynı konudan" kutucuğunun aynısı (düz yüzey + 1 px çerçeve, en az 44 × 44, basınca soluklaşır): bir eylem değil, başka bir sözlük sayfasına bağlantı olduğu için eşik (`LedgePressable`) ve titreşim yok. Eşi olmayan fiilde (sesti) ve fiil olmayan kelimede hiçbir şey çizilmez. Cihazda görülmedi.

## Koyu tema: sahibin referansıyla nötr siyah (28 Kasım)

Sahip kendi seçtiği bir referans ekranın (shadcn tarzı nötr gösterge paneli) renklerini istedi; değerler görüntüden piksel örneklenerek alındı. Zemin #0A0A0A, kart #171717, kart içi yüzey/chip #212121, kontrol kenarlığı / ayırıcı #2E2E2E, güçlü kenarlık #424242, eşik #262626, metin #FAFAFA / #A1A1A1, placeholder #737373, marka yeşili #00BC7D (yumuşak zemin %10), hata #FF6467. 27 Kasım denemesinden farkı: yeşil seçili dolgular duruyor, kilim vurgu renkleri (kırmızı, çivit, mürdüm, sarı) değişmedi. Açık tema dokunulmadı.

Kenarlık kuralı (referanstaki gibi): sayfa zeminindeki kartın dış çizgisi `border.card` ile çizilir; koyu temada şeffaf, kart zeminden yalnızca tonuyla ayrılır. Kart içindeki chip, kutu, şık gibi kontroller `border.default` / `border.strong` ile 1 px çizgili kalır. Yeni bir kart yazarken dış çizgi için `border.default` değil `border.card` kullanılır.

## Sekme çubuğu: kaydırınca küçülür, Android'de gerçek cam (28 Kasım)

Instagram / iOS 26 gibi: aşağı kaydırınca kapsül %72 genişliğe ve 50 px yüksekliğe iner, etiketler söner, yalnızca ikonlar kalır; yukarı kaydırınca, sayfanın tepesine dönünce, sekme değişince ya da küçük çubukta aktif sekmeye dokununca açılır. Değer `TabBarScrollContext`'te tek bir shared value; ekranlar `TabScrollView` (Animated.ScrollView) ile sürer. Şimdilik dört ana sekme ekranı ve `SettingsPage` bağlı; yeni uzun sekme ekranı `ScrollView` yerine `TabScrollView` kullanır. "Hareketi azalt"ta çubuk küçülmez.

Cam: Android 12+'da expo-blur `dimezisBlurViewSdk31Plus` ile gerçek bulanıklık. Bulanıklık yalnızca bir `BlurTargetView`'ın içeriğini görür; her sekme yığını kendi hedefine sarılı (`BottomTabNavigator`), çubuk aktif sekmeninkini kullanır. Dolgu %42-48 saydam, kenar açık bir çizgi, dışında ince koyu hat (`glass.outline`). Android 11 ve altında eskisi gibi opak dolgu.

## Dersler: ders yolu (2 Aralık)

Sahibin isteğiyle Dersler kökü, verdiği referans görseldeki (koyu temalı ders yolu ekranı) düzenin birebir karşılığı; marka adı, maskot ve ikonlar bizim. "75 dersi tek kaydırmada gösterme" kararı bilerek bırakıldı. İlk deneme (ünite renginde zemin, yol çizgisi, fotoğraf) sahibe göre referanstan fazla uzaklaştı, geri alındı.

- Üstte durum çubuğu (`StatsBar`): solda Sırbistan bayrağı şeritleri (araçlar menüsünü açar: sözlük, serbest çalışma, defter, kültür), sağda seri, XP, can; her sayı kendi renginde ikonuyla.
- Üst çubuk simgeleri basılır (3 Aralık gece turu): seri → seri ekranı, XP → İlerleme paneli (ikisi Ana Sayfa yığınında, `initial: false` ile; geri tuşu Ana Sayfa'ya döner), can → `HeartsSheet` alt sayfası (araçlar sayfasının kalıbı: kalan can "3 / 5" ya da Pro'da ∞, sonraki canın süresi, can kuralı, Kapat). Her biri 44×44 basılabilir alan, iki dilde kendi etiketi ("3 günlük seri. Seri ekranını aç"); eskiden üçü tek bir erişilebilirlik öğesiydi. Görünen aralık değişmesin diye simgeler arası boşluk lg → md (basılabilir alana xs dolgu eklendi). Durum metni `heartsStatus` (utils/hearts) ile Quiz ana ekranıyla aynı kuraldan. Cihazda görülmedi.
- Ünite sınavı durağı (3 Aralık gece turu): tekrar dersi olan her ünitenin en üst satırında (yol alttan başladığı için tekrar dersinin ardından), ders durağıyla aynı boy ve eşik, ikon `ribbon` (kupa değil; geçilince de kurdele kalır, tikle karışmasın). Kural ünite sayfasındaki kartla aynı (`unitExamStatus` → `unitExamStop`): tekrar dersi bitmeden kilitli (basınca balon: "Ünite sınavı tekrar dersini bitirince açılır."), %80 ve üstü bitmiş görünümü, altında açık. En iyi puan varsa durağın eşiğinin hemen altında küçük "%85" (`path.muted`); erişilebilirlik etiketinde de. Puanlar Dersler'e her odaklanışta tek sorguyla okunur (`getUnitExamBests`). Sınav durağı hiçbir zaman "sıradaki" değil: baloncuk ve avatar derslerde kalır. Ünite sayfasındaki giriş kartı duruyor. Cihazda görülmedi: yüzdenin bir alttaki madalyona yakınlığı, kilitli balonun yeri.
- Madalyon kutlaması (3 Aralık gece turu): ünitenin tekrar dersi ilk kez bitince Dersler'e dönüşte madalyon bir kez açılır (600 ms: 1,3'e büyüyüp yerine oturur, aynı anda bir tur döner; çıkışı yumuşak, döngü yok), bitince liste bir sonraki üniteye kayar, şerit onu gösterir. "Hareketi azalt"ta madalyon oynamaz, kaydırma animasyonsuz. Karar saf `medallionCelebration` (utils/lessonPath): settings'te `path.medallionCelebrated` son kutlanan ünite; tekrarı bitmiş en ileri ünite ondan ilerideyse kutlanır. Anahtar yoksa kutlama yapılmaz, bugünkü durum yazılır: güncellemeyle gelen eski kullanıcı aylar önceki ünitesi için kutlama görmez; yeni kullanıcıda ilk açılışta "" yazılır, 1. ünite kutlanır. Seviye testi onboarding'de yolun ilk açılışından önce yapıldığı için sessizce yazılır; Ayarlar'dan yeniden yapılıp ileri atlanırsa yalnızca en ileri ünite bir kez kutlanır (bilerek bırakıldı). Madalyon liste penceresinin dışındaysa (çizilmemişse) kutlama oynamaz, kayıt yine yazılmıştır. Cihazda görülmedi.
- Altında sabit ünite şeridi (`UnitBanner`): görünen ünitenin "Bölüm N, Ünite M" etiketi ve adı, ince ayraçla ayrılmış defter düğmesi (ünite sayfası). Referanstaki büyük harfli etiket CLAUDE.md gereği normal yazımla.
- Düz zemin; üniteler arası iki yanı çizgili başlık. Duraklar 66 px, kalın alt eşikli (`LedgePressable`), 8 duraklık dalgayla (`utils/lessonPath.ts`). Bitmiş tikli ünite renginde, sıradaki gri halkalı + üstünde "Başla" baloncuğu, kilitli gri + ders türü ikonu; kilitliye basınca balon.
- Sandık yerine kilim madalyonu (tekrar dersi), baykuş yerine öğrencinin seçtiği kilim avatarı (sıradaki durağın yanında, komşu durağın karşı tarafında).
- Yol ALTTAN başlar (ters `FlatList`): 1. ünite ve ilk ders en altta, öğrenci yukarı kaydırarak ilerler; ünite ayracı ünitenin altında. Şerit, ekranın yarısından fazlasını kaplayan üniteyi gösterir (`itemVisiblePercentThreshold` 55).
- Sahip referanstan sapma istemedi: bu ekranın zemini referanstaki mavimsi koyu gri (`colors.path.*`, yalnızca bu ekran), şeritte beyaz yazı ve BÜYÜK HARFLİ "BÖLÜM 1, ÜNİTE 1" (`toUpper`; CLAUDE.md'deki büyük harf yasağının sahibin açık isteğiyle tek istisnası).

## Piksel karakterler: 18 karakter (3 Aralık)

2 Aralık'taki sekiz karakterin diliyle on yeni karakter (Aralık kuyruğu C2): futbolcu, trompetçi (trubač; "müzisyen" örneği Sırp bağlamında Guča trompetçisi olarak çizildi), öğretmen, guslar, kolo oyuncusu, basketbolcu, ressam, doktor, maramalı köy kızı, siyah-beyaz sokak kedisi. Kurallar `pixelAvatars.test.ts`'te: 16 × 16, palet eksiksiz, kimlikler kalıcı ve sona eklenir, aynı zemin tonu yan yana gelmez, `ink` zemin yok (siyah dış hat kaybolur), en az dört ayrı ten tonu. Kulüp ya da takım arması çizilmez (futbolcu forması düz kırmızı-beyaz şerit). Seçici (`ProfileSection`) satır kırdığı için ızgara düzeni değişmedi; 19 seçenek.

## Koyu tema: mavimsi koyu gri (2 Aralık)

Sahibin isteğiyle Dersler yolunun zemini bütün uygulamaya yayıldı: `darkPalette.ink` #131F24, kart #1A2A31, chip #22313A, ayırıcı #2C3B42, güçlü kenarlık #3C4D55, eşik #2A3A42; metin #F4F7F8 / #A3B1B8. Cam ve örtü tonları da aynı aileye çekildi. 28 Kasım'daki tam nötr siyah rampanın yerine geçti; marka yeşili ve kilim vurgu renkleri değişmedi. Koyu tema satırının açıklaması "siyah" yerine "koyu görünüm".
