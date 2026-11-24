/**
 * Cep konuşma kılavuzu: Sırbistan'a giden birinin ilk günlerde ihtiyaç duyduğu hazır
 * cümleler, duruma göre. Ders değil, başvuru: öğrenci cümleyi dinler, okur, kullanır.
 * Cümleler bilerek cinsiyetsiz ("Izgubio/la sam pasoš" yerine "Ne mogu da nađem pasoš",
 * "vegetarijanac/ka" yerine "Ne jedem meso"): geçmiş zaman ve sıfat konuşanın cinsiyetine
 * göre çekilir, kılavuzda iki biçim yan yana kafa karıştırır. Ekavski, Latin.
 * Kimlikler değişmez (ses klibi anahtarı `phrase_<id>`).
 */
import type { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

export interface Phrase {
  id: string;
  serbian: string;
  turkish: string;
  english: string;
}

export interface PhraseSection {
  id: string;
  titleTr: string;
  titleEn: string;
  icon: IconName;
  phrases: Phrase[];
}

export const PHRASEBOOK: PhraseSection[] = [
  {
    id: 'basics',
    titleTr: 'Temel',
    titleEn: 'Basics',
    icon: 'chatbubble-ellipses-outline',
    phrases: [
      { id: 'basics_01', serbian: 'Dobar dan.', turkish: 'İyi günler. (Merhaba)', english: 'Good day. (Hello)' },
      { id: 'basics_02', serbian: 'Hvala lepo.', turkish: 'Çok teşekkürler.', english: 'Thank you very much.' },
      { id: 'basics_03', serbian: 'Izvinite.', turkish: 'Affedersiniz.', english: 'Excuse me.' },
      { id: 'basics_04', serbian: 'Ne razumem.', turkish: 'Anlamıyorum.', english: "I don't understand." },
      { id: 'basics_05', serbian: 'Da li govorite engleski?', turkish: 'İngilizce konuşuyor musunuz?', english: 'Do you speak English?' },
      { id: 'basics_06', serbian: 'Možete li da ponovite, molim vas?', turkish: 'Tekrar eder misiniz, lütfen?', english: 'Could you repeat that, please?' },
      { id: 'basics_07', serbian: 'Polako, molim vas.', turkish: 'Yavaş, lütfen.', english: 'Slowly, please.' },
    ],
  },
  {
    id: 'cafe',
    titleTr: 'Kafe ve restoran',
    titleEn: 'Café and restaurant',
    icon: 'cafe-outline',
    phrases: [
      { id: 'cafe_01', serbian: 'Jednu kafu, molim.', turkish: 'Bir kahve, lütfen.', english: 'One coffee, please.' },
      { id: 'cafe_02', serbian: 'Da li imate jelovnik na engleskom?', turkish: 'İngilizce menünüz var mı?', english: 'Do you have a menu in English?' },
      { id: 'cafe_03', serbian: 'Šta preporučujete?', turkish: 'Ne önerirsiniz?', english: 'What do you recommend?' },
      { id: 'cafe_04', serbian: 'Ne jedem meso.', turkish: 'Et yemiyorum.', english: "I don't eat meat." },
      { id: 'cafe_05', serbian: 'Račun, molim.', turkish: 'Hesap, lütfen.', english: 'The bill, please.' },
      { id: 'cafe_06', serbian: 'Mogu li da platim karticom?', turkish: 'Kartla ödeyebilir miyim?', english: 'Can I pay by card?' },
    ],
  },
  {
    id: 'shopping',
    titleTr: 'Alışveriş',
    titleEn: 'Shopping',
    icon: 'basket-outline',
    phrases: [
      { id: 'shopping_01', serbian: 'Koliko košta?', turkish: 'Ne kadar?', english: 'How much is it?' },
      { id: 'shopping_02', serbian: 'Samo gledam, hvala.', turkish: 'Sadece bakıyorum, teşekkürler.', english: "I'm just looking, thanks." },
      { id: 'shopping_03', serbian: 'Dajte mi kilogram jabuka.', turkish: 'Bir kilo elma verin.', english: 'Give me a kilo of apples.' },
      { id: 'shopping_04', serbian: 'Imate li kesu?', turkish: 'Poşetiniz var mı?', english: 'Do you have a bag?' },
      { id: 'shopping_05', serbian: 'To je skupo.', turkish: 'Bu pahalı.', english: "That's expensive." },
    ],
  },
  {
    id: 'transport',
    titleTr: 'Yol ve ulaşım',
    titleEn: 'Getting around',
    icon: 'bus-outline',
    phrases: [
      { id: 'transport_01', serbian: 'Kako da stignem do centra?', turkish: 'Merkeze nasıl giderim?', english: 'How do I get to the centre?' },
      { id: 'transport_02', serbian: 'Da li je daleko?', turkish: 'Uzak mı?', english: 'Is it far?' },
      { id: 'transport_03', serbian: 'Gde je autobuska stanica?', turkish: 'Otogar nerede?', english: 'Where is the bus station?' },
      { id: 'transport_04', serbian: 'Koliko košta karta?', turkish: 'Bilet ne kadar?', english: 'How much is the ticket?' },
      { id: 'transport_05', serbian: 'Do aerodroma, molim.', turkish: 'Havalimanına, lütfen.', english: 'To the airport, please.' },
      { id: 'transport_06', serbian: 'Stanite ovde, molim vas.', turkish: 'Burada durun, lütfen.', english: 'Stop here, please.' },
    ],
  },
  {
    id: 'hotel',
    titleTr: 'Otel',
    titleEn: 'Hotel',
    icon: 'bed-outline',
    phrases: [
      { id: 'hotel_01', serbian: 'Imam rezervaciju.', turkish: 'Rezervasyonum var.', english: 'I have a reservation.' },
      { id: 'hotel_02', serbian: 'Da li je doručak uključen?', turkish: 'Kahvaltı dahil mi?', english: 'Is breakfast included?' },
      { id: 'hotel_03', serbian: 'Koja je šifra za internet?', turkish: 'İnternet şifresi ne?', english: "What's the Wi-Fi password?" },
      { id: 'hotel_04', serbian: 'U koliko sati je odjava?', turkish: 'Çıkış saat kaçta?', english: 'What time is check-out?' },
    ],
  },
  {
    id: 'emergency',
    titleTr: 'Acil durum',
    titleEn: 'Emergency',
    icon: 'medkit-outline',
    phrases: [
      { id: 'emergency_01', serbian: 'Upomoć!', turkish: 'İmdat!', english: 'Help!' },
      { id: 'emergency_02', serbian: 'Pozovite hitnu pomoć!', turkish: 'Ambulans çağırın!', english: 'Call an ambulance!' },
      { id: 'emergency_03', serbian: 'Treba mi lekar.', turkish: 'Doktora ihtiyacım var.', english: 'I need a doctor.' },
      { id: 'emergency_04', serbian: 'Gde je apoteka?', turkish: 'Eczane nerede?', english: 'Where is the pharmacy?' },
      { id: 'emergency_05', serbian: 'Ne mogu da nađem pasoš.', turkish: 'Pasaportumu bulamıyorum.', english: "I can't find my passport." },
      { id: 'emergency_06', serbian: 'Gde je policija?', turkish: 'Polis nerede?', english: 'Where are the police?' },
    ],
  },
];
