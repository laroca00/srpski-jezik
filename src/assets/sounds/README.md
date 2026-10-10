# Sesler

Bu klasör kasıtlı olarak boş. Telaffuz sesleri bundle'a gömülmüyor — ilk
çalmada `audioService.ts` üzerinden indirilip cihazın documents dizininde
cache'leniyor (bkz. src/services/audioService.ts). audio_url olmayan/indirilemeyen
kelimeler için `expo-speech` ile cihaz üstü TTS fallback devreye giriyor.

Bu yaklaşımın nedeni: 130 kelime × ses dosyası (~30-40MB) uygulamanın bundle
boyutuna eklenmesin, sadece gerçekten çalınan kelimeler indirilsin.
