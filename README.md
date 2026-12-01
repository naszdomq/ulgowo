# Ulgowo 4.0 – zniżki od ludzi, dla ludzi 🎟️

Ludzie oddają i odbierają zniżki, kody, vouchery, karty rabatowe i linki polecające. Każda wymiana ma rezerwację na 15 minut, sejf na kod, czat pod nadzorem i panel admina.

## Co nowego w 4.0
- **Nowy, spokojny wygląd** – biel + jeden niebieski kolor, czytelna typografia, mniej tekstu. Bez ekranu powitalnego.
- **Nowy baner** – „Zniżki, które ktoś już ma.”, licznik „Użytkownicy zaoszczędzili już X zł”, popularne marki i pasek wymian na żywo.
- **Logo marek** przy ofertach, w wynikach i w czacie (ikonka ze strony marki, a gdy jej brak – kolorowy skrót, np. „MC”).
- **Podpowiedzi w wyszukiwarce** – wpisz „mc”, „mcd” albo „maczek” → McDonald’s z logo i liczbą dostępnych zniżek. Tak samo w formularzu dodawania.
- **Polecenia w %** zamiast gwiazdek – przy każdej osobie: „96% poleca · 27 transakcji”, profil z paskiem poleceń i **komentarzami innych**. Na głównej **ranking najbardziej polecanych**.
- **Czat jak na OLX** – u góry osoba i ogłoszenie, jeden przycisk akcji, proste dymki, daty, szybkie odpowiedzi; lista rozmów z logo marki i podglądem ostatniej wiadomości.
- **„Ile oszczędza?”** – nowe pole przy ofercie (np. ~15 zł taniej).

## Jak przetestować (tryb demo)
Dane są tylko w Twojej przeglądarce. **Zaloguj się** → na dole:
- **Użytkownik** (demo@ulgowo.pl / demo123) – ma stałą zniżkę Rossmann,
- **Admin** (admin@ulgowo.pl / admin123) – Panel admina.

Spróbuj:
1. Wpisz w wyszukiwarce **mcd** → wybierz McDonald’s z listy.
2. Oferta Zalando → **Napisz** → kliknij szybkie pytanie → **Chcę skorzystać** → **Odkryj kod** → **Działa – zakończ** → **Polecam** + komentarz.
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
