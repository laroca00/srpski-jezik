/**
 * Ana Sayfa'nın selamı Sırpça (27 Kasım, sahibin isteği: "bize ait hissettirsin").
 * Arayüz dilinden bağımsız, Latin kaynak; Kiril tercihinde ekran transliterate eder.
 * "Laku noć" bir veda sözü, gece yarısından sonra da selam "Dobro veče" kalır.
 */
export function serbianGreeting(hour: number): string {
  if (hour >= 5 && hour < 10) return 'Dobro jutro';
  if (hour >= 10 && hour < 18) return 'Dobar dan';
  return 'Dobro veče';
}
