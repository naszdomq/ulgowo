# Ulgowo 3.0 – zniżki od ludzi, dla ludzi 🎟️

Ludzie oddają i odbierają zniżki, kody, vouchery, karty rabatowe i linki polecające. Każda wymiana ma rezerwację na 15 minut, sejf na kod, czat pod nadzorem AI i panel admina.

## Co nowego w 3.0
- **Nowy wygląd** – fiolet + limonka, karty w kształcie biletów z dużą zniżką („-20%”, „2 za 1”), animowany ekran startowy.
- **Ekran powitalny** dla nowych osób (4 slajdy: jak to działa, bezpieczeństwo, uczciwe zasady).
- **Czat przed rezerwacją** – przycisk „Zapytaj”: dopytujesz o szczegóły, a z tej samej rozmowy rezerwujesz.
- **Stałe zniżki i Dyżur 24/7** – np. karta lub kupon w aplikacji. Gdy ktoś rezerwuje, właściciel dostaje alert „Ktoś chce skorzystać!” i od ręki wysyła kod (wpisuje go albo dodaje zrzut ekranu QR). Przełącznik „Dyżur / Offline” jest zawsze w nagłówku.
- **Alerty o markach** – „Powiadamiaj o nowych zniżkach: Starbucks” → powiadomienie, gdy ktoś doda taką zniżkę.
- **Nadzór nad treściami** – wulgaryzmy i słowa z listy admina blokowane od razu, limit wiadomości na minutę, wykrywanie duplikatów ogłoszeń.
- **Panel admina** (zamiast „moderatora”) z zakładką **Ustawienia**: lista słów zakazanych, czas rezerwacji, próg automatycznej blokady.
- **Jasne zasady odpowiedzialności**: dokładamy starań o bezpieczeństwo, ale nie dochodzimy roszczeń między użytkownikami – możemy blokować konta (Regulamin §9, ekran powitalny, stopka).
- **Większy tekst** w ustawieniach konta – wygodnie dla starszych osób.

## Jak przetestować (tryb demo)
Dane są tylko w Twojej przeglądarce. **Zaloguj się** → na dole:
- **Użytkownik** (demo@ulgowo.pl / demo123) – ma stałą zniżkę i Dyżur,
- **Admin** (admin@ulgowo.pl / admin123) – Panel admina.

Spróbuj:
1. Oferta IKEA → **Zapytaj** → napisz coś → **Chcę skorzystać** → druga strona wyśle kod → **Odkryj kod** → **Działa** → oceń.
2. Konto → Dyżur 24/7 → **Demo: ktoś prosi o kod** → na górze wyskoczy alert → **Wyślij kod** → wpisz dowolny kod.
3. Przy dowolnej ofercie kliknij **Powiadamiaj o nowych zniżkach** (np. wpisz „Starbucks” w wyszukiwarce → Powiadom mnie) – po kilku sekundach przyjdzie alert.
4. W czacie napisz „Prześlij BLIK” albo wulgaryzm – zobaczysz blokadę.
5. Jako Admin: Flagi AI, Zgłoszenia, Problemy, Ustawienia (dopisz słowo zakazane), Tester AI.
6. Konto → **Przywróć dane demo**, żeby zacząć od nowa.

## Wrzucenie na GitHub
Repo `ulgowo` → **Add file → Upload files** → wrzuć `index.html` i `sw.js` (podmienią stare) → **Commit changes**. Telefon pokazuje starą wersję? Odśwież 2 razy.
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
