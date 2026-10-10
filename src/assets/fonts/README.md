# Fontlar

Bu klasörde elle eklenmiş bir `.ttf` dosyası yok — proje `@expo-google-fonts/inter`
ve `@expo-google-fonts/playfair-display` npm paketlerini kullanıyor (bkz.
`src/App.tsx`, `useFonts(...)`). Bu paketler doğru font ağırlıklarını
(Inter_400Regular, Inter_600SemiBold, Inter_700Bold, PlayfairDisplay_700Bold)
otomatik olarak sağlıyor; elle dosya yönetmeye gerek kalmıyor.

Farklı/özel bir font eklemek istersen: `.ttf` dosyasını buraya koy, `app.json`'a
`expo-font` plugin'i içinde referans ver ve `App.tsx`'teki `useFonts` çağrısına ekle.
