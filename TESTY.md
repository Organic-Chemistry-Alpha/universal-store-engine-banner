# Kontrola wersji 1.0.0

## Canvas 2D i 60 klatek na sekundę

17 grudnia 2026 r. wykorzystano Chromium 158.0.8127.0 w trybie bezokienkowym z wyłączoną akceleracją GPU. Rozmiar płótna wynosił 1280 × 480 pikseli. Pomiar obejmował jeden widoczny baner, 0,35 sekundy rozgrzewki oraz około 2,4 sekundy zliczania wywołań rysowania na wzór. Każdy wzór sprawdzono również w dwóch punktach czasu oraz testem zaznaczenia ilustracji.

W końcowej serii mediana dla 18 wzorów wyniosła **58,45 kl./s**. Wstępny przebieg z równoczesnym renderowaniem filmu wykazał większe wahania, od 49,9 do 59,7 kl./s. Są to krótkie pomiary wywołań renderera w jednym środowisku. Nie mierzą fizycznego odświeżania wyświetlacza ani długotrwałej pracy telefonu na baterii.

| Profil | Klatki/s w końcowym przebiegu |
|---|---:|
| luxury-fashion | 55,5 |
| beauty-cosmetics | 59,9 |
| home-interior | 59,1 |
| electronics-technology | 59,0 |
| sport-fitness | 55,2 |
| automotive | 58,4 |
| pet-shop | 58,6 |
| digital-products | 58,5 |
| apparel-accessories | 58,4 |
| footwear | 59,0 |
| pharmacy | 57,2 |
| books-music-film | 57,3 |
| av-appliances | 56,1 |
| sportswear | 58,4 |
| groceries | 58,1 |
| smartphones-accessories | 59,6 |
| jewellery | 59,9 |
| kids-essentials | 59,8 |
| oca | 58,9 |

Aby powtórzyć test na własnym sprzęcie, pobierz i rozpakuj repozytorium. Otwórz [test-canvas.html](test-canvas.html) obok plików źródłowych w przeglądarce. Uruchom test przy widocznym całym płótnie. Zapisz wyniki, szerokość ekranu i tryb zasilania.

## Studio i instalator

- Chromium na komputerze oraz widoki mobilne o szerokości 390 i 320 pikseli CSS. Sprawdzono wybór branży, edycję i przeciąganie warstw, zmianę kolejności, blokowanie, duplikowanie, cofanie i ponawianie, zdjęcie, własny projekt, zapis w przeglądarce, JSON, PNG i nagranie WebM.
- W lokalnym środowisku WordPress Playground z PHP 8.3, WordPressem 7.2, WooCommerce 11.4.1 i bazą SQLite sprawdzono aktywację wtyczki oraz zapis w panelu. Po przeładowaniu wczytano projekt. Sprawdzono odnośnik, pauzę, preferencję ograniczenia ruchu i zmianę szerokości okna.
- W teście z OCA Store Engine i profilem Obuwie przygotowano dane profilu w środowisku testowym. Właściwy baner pojawiał się pojedynczo w katalogu OCA i w bloku kolekcji produktów WooCommerce. Nie badano importu całego sklepu do MySQL.
- Po instalacji i aktywacji na kopii testowej można uruchomić `wp eval-file wp-smoke.php` z katalogu źródeł. Test sprawdza m.in. kody profili, odrzucanie niepoprawnych adresów i wyświetlanie danych z projektu. Wykorzystuje tymczasowe filtry.
- Film demonstracyjny zawiera 1860 klatek H.264 w 1920 × 1080 przy stałych 60 kl./s. Zweryfikowano pełne dekodowanie i czas trwania 31 sekund. Animowany podgląd WebP jest krótszy i zapętla się.

[Wróć do instrukcji](README.md)
