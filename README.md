# Ulgowo 5.0 – osobiste zniżki od ludzi 🎟️

Ktoś ma zniżkę, której nie użyje – Ty płacisz mniej. Na Ulgowo są **tylko osobiste, jednorazowe kody**: kupony z aplikacji, rabaty pracownicze, karty stałego klienta, kody z banku/abonamentu, bony urodzinowe i kupony z paragonu. Kodów z internetu nie publikujemy.

## Co nowego w 5.0
- **Nowy baner**: hasło „Ktoś ma zniżkę, której nie użyje. Ty płacisz mniej.”, popularne marki i **animowany przykład wymiany** z ceną przed i po (McDonald’s, rabat pracowniczy w Reserved, kino 2 za 1 z banku).
- **„Jakie zniżki tu znajdziesz”** – 6 rodzajów kodów, każdy to też filtr.
- **Każde ogłoszenie ma rodzaj kodu** („Z aplikacji”, „Rabat pracowniczy”…) i potwierdzenie: kod jest mój, nieużyty, nie z internetu.
- **Rabat pracowniczy** – nowy sposób przekazania „Kupię za Ciebie ze swoim rabatem” + ostrzeżenie o regulaminie pracodawcy.
- **Blokada kodów z internetu**: słowa typu „z internetu”, „z gazetki”, „od influencera” oraz ten sam kod u dwóch osób → ogłoszenie odrzucone.
- Nowe sekcje: „Twój kupon i tak przepadnie” (dla dawców), „Jak działa wymiana”, opinie po wymianach, pytania i odpowiedzi, okno „Jakie kody są dozwolone”, nowy §3a Regulaminu.

## Jak przetestować (tryb demo)
Dane są tylko w Twojej przeglądarce. **Zaloguj się** → na dole:
- **Użytkownik** (demo@ulgowo.pl / demo123) – ma stałą zniżkę Rossmann,
- **Admin** (admin@ulgowo.pl / admin123) – Panel admina.

Spróbuj:
1. Wpisz w wyszukiwarce **mcd** → wybierz McDonald’s z listy. Albo kliknij kafelek „Rabaty pracownicze”.
2. Oferta „Bon urodzinowy -20%” (Zalando) → **Napisz** → kliknij szybkie pytanie → **Chcę skorzystać** → **Odkryj kod** → **Działa – zakończ** → **Polecam** + komentarz.
3. Kliknij czyjeś imię → zobaczysz % poleceń, transakcje i opinie.
4. Konto → **Demo: zasymuluj prośbę** → na górze wyskoczy alert → **Wyślij kod**.
5. W czacie napisz „Prześlij BLIK” albo wulgaryzm – zobaczysz blokadę.
6. Konto → **Przywróć dane demo**, żeby zacząć od nowa.

## Wrzucenie na GitHub
Repo `ulgowo` → **Add file → Upload files** → wrzuć `index.html`, `sw.js`, `manifest.json`, `icon.svg`, `icon-192.png`, `icon-512.png` (podmienią stare) → **Commit changes**. Telefon pokazuje starą wersję? Odśwież 2 razy.
Folder `supabase` (wersja serwerowa) najłatwiej wrzucić z komputera – rozpakuj ZIP i przeciągnij folder.

## Etap 2 – prawdziwi użytkownicy (Supabase, 0 zł na start)
1. **supabase.com** → New project (region Frankfurt).
2. **SQL Editor** → wklej `supabase/schema.sql` → Run. (Database → Extensions → włącz `pg_cron` i uruchom ostatni blok jeszcze raz.)
3. **Authentication**: E-mail z potwierdzeniem + Google. SMS później (płatny za każdą wiadomość).
4. Funkcja AI: klucz z **aistudio.google.com**, potem na komputerze:
   ```
   npx supabase login
   npx supabase link --project-ref TWOJ_PROJEKT
   npx supabase secrets set GEMINI_API_KEY=twoj_klucz
   npx supabase functions deploy moderate
   ```
5. Powiadomienia 24/7:
   ```
   npx web-push generate-vapid-keys
   npx supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:kontakt@ulgowo.pl WEBHOOK_SECRET=dowolne_haslo
   npx supabase functions deploy push --no-verify-jwt
   ```
   Database → Webhooks → tabela `notices`, INSERT → funkcja `push`, nagłówek `x-webhook-secret: dowolne_haslo`. Klucz publiczny wpisz w `index.html` → `APP.vapidPublicKey`.
6. Nadaj sobie admina (SQL Editor):
   `update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'twoj@email.pl');`
7. Ostatni krok: przepięcie `index.html` z localStorage na Supabase – mogę to zrobić z Tobą.

**Sprawdzone testami na bazie:** niezweryfikowani nie dodają ofert, limity działają, nikt nie aktywuje oferty z pominięciem AI, dwie osoby nie zarezerwują jednej oferty, stałej zniżki nie zarezerwujesz, gdy właściciel jest poza dyżurem, rozmowa „Zapytaj” zamienia się w rezerwację, kod z wymiany widzi tylko biorca (przez sejf), po przekazaniu stała zniżka od razu wolna dla kolejnej osoby, limit 12 wiadomości/min, 2 zgłoszenia = automatyczna blokada, alert o obserwowanej marce, tylko admin zmienia słowa zakazane i banuje.

## Ustawienia (`index.html`, `const APP`)
`lockMinutes` (15), `confirmHours` (48), `reportThreshold` (2), `moderationEndpoint`, `vapidPublicKey`, `demo` (wyłącz przed startem).

## Zanim ruszysz naprawdę
- Uzupełnij dane w Regulaminie i Polityce prywatności (`[imię i nazwisko`) i daj do sprawdzenia prawnikowi.
- Zarabianie: wyróżnienia, linki partnerskie, AdSense (najlepiej na własnej domenie).
