# Ulgowo – architektura bezpieczeństwa i analiza rynku

## 1. Czego uczą nas podobne serwisy

| Serwis | Co robi dobrze | Co bierzemy do Ulgowo |
|---|---|---|
| **Vinted** (LT/PL) | Pieniądze kupującego są trzymane do potwierdzenia „Wszystko OK”; kupujący ma 2 dni na zgłoszenie problemu, potem zamówienie kończy się automatycznie. Automatyczne filtry blokują podejrzane treści. Serwis nigdy nie prosi o e-mail ani telefon w trakcie sprzedaży. | 48 h na sprawdzenie kodu + auto-zakończenie, filtry AI w czacie, ostrzeżenie przy próbie przejścia na WhatsApp |
| **Raise / CardCash** (USA, giełdy kart podarunkowych) | Gwarancja zwrotu pieniędzy (Raise – 1 rok, CardCash – 45 dni), weryfikacja kart przed wystawieniem, własne systemy antyfraudowe | Sejf na kod z dziennikiem odkryć (dowód w sporze), docelowo bezpieczna płatność z gwarancją zwrotu |
| **OLX / Allegro Lokalnie** (PL) | Wiele oszustw to fałszywe linki „do odbioru płatności” i prośby o BLIK | Te dokładnie wzorce są twardo blokowane przez AI |
| **Too Good To Go** | Rezerwacja na czas, prosty odbiór | Lock 15 min – oferta tylko dla jednej osoby |
| **Airbnb / BlaBlaCar** | Profile z weryfikacją, opinie obu stron | Trust Score, poziomy, oceny po każdej wymianie |

**Luka rynkowa:** w Polsce kody polecające i zniżki krążą na grupach Facebooka, Pepperze i Discordzie – bez weryfikacji, bez rezerwacji i bez ochrony przed oszustami. Ulgowo łączy wygodę tablicy ogłoszeń z bezpieczeństwem giełdy (sejf + spór + moderacja).

## 2. Cztery filary

### Filar 1 – Reputacja i weryfikacja
- **Gość** – tylko przegląda.
- **Nowy użytkownik** – ma konto, ale nie ma potwierdzonego e-maila i telefonu → **nie może handlować**.
- **Zweryfikowany** – e-mail + telefon. Okres próbny (pierwsze 3 wymiany): 2 oferty, 3 rezerwacje/dzień. Potem 6/6.
- **Zaufany Dawca** – min. 5 wymian, średnia ≥ 4,5, 14 dni stażu, zero ostrzeżeń: 20 ofert, 10 rezerwacji/dzień, wyżej w wynikach.
- **Trust Score 0–100**: e-mail +10, telefon +25, tożsamość +15, wymiany do +25, oceny do +15, staż do +10, każde ostrzeżenie −15, każde nieprzekazanie po rezerwacji −4.

### Filar 2 – Lock 15 min i pokój wymiany
1. „Chcę skorzystać” → **atomowa** blokada w bazie (`reserve_offer`): wygrywa pierwszy, drugi dostaje „Oferta niedostępna”.
2. Otwiera się **pokój wymiany**: czat + pasek postępu (Rezerwacja → Przekazanie → Sprawdzenie → Ocena) + dziennik zdarzeń.
3. Dawca klika **„Przekaż”** → biorca może **odkryć kod z sejfu** (`reveal_secret` – zapis czasu w dzienniku).
4. Biorca: **„Działa”** albo **„Mam problem”** (spór). Po 48 h bez reakcji – automatyczne zakończenie.
5. Wygasła rezerwacja wraca na listę; dawca, który nie odpisał, dostaje „nieprzekazanie” (−4 pkt).

### Filar 3 – Nadzór AI
- Każde **ogłoszenie** i każda **wiadomość** przechodzi przez `moderateContent()`.
- Warstwa 1: **reguły** (BLIK, dane kart, hasła/PIN/SMS, PESEL, fałszywe linki „odbioru płatności”, domeny udające marki, skracacze linków, przedpłata, WhatsApp/telefon, kradzione kody, zakazane kategorie).
- Warstwa 2: **model językowy** (Gemini lub Claude) z instrukcją po polsku i wymuszonym formatem JSON. Treść użytkownika jest oznaczona jako dane (ochrona przed „prompt injection”).
- Werdykt: `ALLOW` (publikuj), `WARN` (ostrzeżenie dla odbiorcy / oferta czeka na admina), `BLOCK` (nie publikuj, nie dostarczaj). Zawsze wygrywa **surowszy** werdykt. Gdy AI nie odpowiada – działają reguły.
- W bazie nowe oferty i wiadomości mają status `pending` i są **niewidoczne**, dopóki serwer nie wyda werdyktu. Przeglądarka nie może tego obejść.

### Filar 4 – Panel admina
- **Przegląd**: liczniki flag, zgłoszeń, sporów, odwołań, zbanowanych kont, aktywnych rezerwacji, ostatnie zdarzenia, **tester AI**.
- **Zgłoszenia**: pogrupowane po ofertach i użytkownikach, licznik, oznaczenie automatycznej blokady (próg: 2 zgłoszenia od różnych osób), akcje jednym kliknięciem.
- **Flagi AI**: treść, ryzyko, kategorie, powody, autor z Trust Score → „Zatwierdź” / „Odrzuć + ostrzeżenie”.
- **Problemy**: dziennik (kiedy odkryto kod!), podgląd czatu → ostrzeżenie, blokada konta albo zamknięcie zgłoszenia (Ulgowo nie rozstrzyga roszczeń).
- **Ustawienia**: lista słów zakazanych, czas rezerwacji, próg automatycznej blokady.
- **Użytkownicy**: wyszukiwarka, ban (ukrywa wszystkie oferty i przerywa wymiany, ostrzegając drugą stronę), przywrócenie, ręczna weryfikacja.
- **Dziennik**: każda decyzja ludzi, systemu i AI.

## 3. Technologia (za 0 zł na start)

| Element | Usługa | Darmowy limit |
|---|---|---|
| Strona | GitHub Pages | darmowe |
| Baza, logowanie, RLS | Supabase (plan Free) | 500 MB bazy, 50 000 aktywnych użytkowników/mies., 500 000 wywołań funkcji/mies. |
| Funkcja AI | Supabase Edge Functions | w ramach limitu wyżej |
| Model AI | Google Gemini API | darmowy pakiet z limitami zapytań – **uwaga:** dane z darmowego pakietu Google może wykorzystywać do ulepszania usług; przy prawdziwych użytkownikach przejdź na płatny pakiet (grosze miesięcznie) lub Claude |
| Powiadomienia | Web Push / Firebase Cloud Messaging | darmowe |

**Czego nie da się zrobić za 0 zł:**
- **SMS-y weryfikacyjne** kosztują (Firebase Phone Auth jest rozliczany za każdy SMS i wymaga planu Blaze; Supabase wymaga zewnętrznego dostawcy SMS, np. Twilio). Na start: weryfikacja e-mail + logowanie Google, a SMS włączasz, gdy pojawi się ruch (kilkanaście groszy za SMS).
- **Weryfikacja tożsamości** (dowód / bank) – płatni dostawcy.
- **Bezpieczna płatność z gwarancją zwrotu** (escrow) – wymaga operatora płatności dla marketplace'ów (np. Stripe Connect, PayU, Przelewy24) i zwykle działalności gospodarczej.

## 4. Prawo (skrót – nie jest to porada prawna)
- **DSA (Akt o usługach cyfrowych)** obowiązuje wszystkie platformy online w UE od 17.02.2024: mechanizm zgłaszania treści (jest), uzasadnienie każdej decyzji moderacyjnej dla użytkownika (jest – powiadomienie z powodem), odwołania (są), punkt kontaktowy (w Regulaminie). Mikro i małe firmy są zwolnione z przesyłania uzasadnień do unijnej bazy przejrzystości.
- **RODO**: polityka prywatności, informacja o automatycznej moderacji, prawo do weryfikacji decyzji przez człowieka.
- **Regulaminy marek**: część zniżek (np. pracownicze, imienne) zabrania przekazywania – odpowiedzialność Dawcy, a AI oznacza podejrzane przypadki.
- Gdy zaczniesz zarabiać (reklamy, wyróżnienia) – zarejestruj działalność; przy płatnościach między użytkownikami dochodzą obowiązki raportowe platform (DAC7).

## 5. „Gwarancja bezpieczeństwa” – co możemy uczciwie obiecać
Żaden serwis nie może zagwarantować 100% braku oszustów. Ulgowo może obiecać **proces**:
1. Handlują tylko zweryfikowane osoby.
2. Nikt nie zabierze Ci zarezerwowanej oferty.
3. Nie musisz płacić przed sprawdzeniem kodu – i Regulamin tego zabrania.
4. AI zatrzymuje znane schematy oszustw, zanim dotrą do Ciebie.
5. Masz 48 h na zgłoszenie problemu; admin sprawdza dziennik i blokuje konta, które łamią zasady (bez rozstrzygania roszczeń).
6. Oszust traci konto natychmiast, a druga strona dostaje ostrzeżenie.

Prawdziwą **„Gwarancję zwrotu pieniędzy”** (jak Raise/Vinted) można dodać dopiero z płatnościami przez Ulgowo (escrow) – to naturalny etap 3.

## 6. Plan wdrożenia
1. **Teraz:** wersja demo na GitHub Pages – testy z rodziną i znajomymi.
2. **Etap 2 (0 zł):** Supabase + `schema.sql` + funkcja `moderate` + Gemini, logowanie e-mail/Google, własna domena.
3. **Etap 3:** SMS-y, płatności z escrow i gwarancją zwrotu, weryfikacja tożsamości, aplikacja w Google Play (PWABuilder).
4. **Zarabianie:** wyróżnienia ofert, linki partnerskie sklepów, AdSense, opłata serwisowa za „Bezpieczną płatność”.

## 7. Strategia na rynek polski (wersja 3.0)

**Czym różnimy się od Peppera (bez kopiowania):** Pepper to społeczność, która publikuje *publiczne* okazje ze sklepów i ocenia je głosami. Ulgowo to wymiana *prywatnych* zniżek między ludźmi – kodów, kart, kuponów z aplikacji i linków polecających – z rezerwacją, sejfem i czatem. Nie ma u nas głosowania, agregowania promocji sklepów ani ich słownictwa. Nasze własne elementy: bilet-kupon, Dyżur 24/7, Sejf, Trust Score, alerty o markach.

**Dlaczego może się przyjąć:**
- linki polecające (Revolut, Uber, Bolt, Booking…) – ludzie *chcą* je rozdawać, bo dostają bonus → darmowa, naturalna podaż ofert;
- stałe zniżki (karty, aplikacje) – jedna osoba może pomóc dziesiątkom ludzi, a Dyżur zamienia to w „usługę na żądanie”;
- alerty o markach – powód, żeby zainstalować aplikację i do niej wracać.

**Pierwsze kroki wzrostu (prosto):**
1. Start w jednym mieście (Warszawa) + grupy studenckie i osiedlowe na Facebooku.
2. Każda oferta ma link do udostępnienia (np. „Mam -30% w Rossmannie – weź na Ulgowo”).
3. Później: strony marek („Kody Uber”, „Zniżki IKEA”) widoczne w Google.

**Dla kogo:** wygląd i język są proste dla każdego (duże przyciski, przełącznik „Większy tekst”). **Konta i wymiany – tylko dla osób pełnoletnich.** Na platformie obcy ludzie piszą do siebie, umawiają się na spotkania i rozliczają pieniądze, a w Polsce osoba poniżej 16 lat nie może sama zgodzić się na przetwarzanie danych w takiej usłudze. Przeglądać oferty może każdy.

**Odpowiedzialność:** Ulgowo dokłada wszelkich starań o bezpieczeństwo, ale nie jest stroną wymian i nie dochodzi roszczeń między użytkownikami. Narzędzia admina: ostrzeżenie, ukrycie treści, zawieszenie lub blokada konta oraz przekazanie dziennika wymiany organom na ich żądanie (Regulamin §9).
