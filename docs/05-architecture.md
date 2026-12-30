# Study flow - Architektura projektu

## 1. Wykorzystywane technologie

Aplikacja StudyFlow będzie tworzona z wykorzystaniem następujących technologii:

- **Angular 22.2** – główny framework frontendowy, odpowiedzialny za budowę interfejsu użytkownika i obsługę logiki aplikacji.
- **TypeScript 6.0.2** – język programowania wykorzystywany w projekcie Angular.
- **HTML i SCSS** – technologie wykorzystywane do tworzenia struktury i wyglądu interfejsu.
- **Supabase** – rozwiązanie backendowe zapewniające uwierzytelnianie użytkowników (Auth), relacyjną bazę danych PostgreSQL, przechowywanie plików (Storage) oraz REST API.
- **Chart.js i ng2-charts** – biblioteki wykorzystywane do tworzenia wykresów i wizualizacji danych.

## 2. Architektura aplikacji

Aplikacja będzie opierać się na architekturze klient-serwer. Angular będzie odpowiadać za interfejs użytkownika i obsługę poszczególnych funkcjonalności, natomiast Supabase za uwierzytelnianie, przechowywanie danych i plików.

Kod frontendowy zostanie podzielony według obszarów funkcjonalnych. Dzięki temu każdy fragment aplikacji (np. cele lub zadania) zawiera w jednym miejscu widoki, serwis i modele, co ułatwia rozwój i utrzymanie.

Główne warstwy:

- **features** – samodzielne obszary aplikacji (uwierzytelnianie, cele, zadania itd.). Widoki, serwisy i modele znajdują się w katalogu danego feature’a.
- **core** – elementy współdzielone w całej aplikacji i tworzone jako singletony, m.in. klient Supabase, guardy oraz ewentualny interceptor.
- **shared** – reużywalne komponenty interfejsu bez logiki domenowej, np. stany pustej listy i ładowania oraz dialog potwierdzenia.

Komunikacja z backendem odbywa się przez serwisy Angulara. Serwis należy do feature’a, którego danych dotyczy (np. `goals/goal.service.ts`), a nie do wspólnego katalogu `services/`.

## 3. Struktura projektu

```text
src/app/
├── core/
│   ├── supabase.client.ts
│   └── auth.guard.ts
├── shared/
│   ├── empty-state/
│   └── loading-state/
├── layout/
│   └── shell/
├── features/
│   ├── auth/
│   │   ├── login/
│   │   ├── register/
│   │   └── auth.routes.ts
│   ├── dashboard/
│   ├── goals/
│   │   ├── goal-list/
│   │   ├── goal-detail/
│   │   ├── goal-form/
│   │   ├── goal.service.ts
│   │   ├── goal.model.ts
│   │   └── goals.routes.ts
│   ├── tasks/
│   ├── materials/
│   ├── schedule/
│   ├── statistics/
│   └── profile/
├── app.routes.ts
└── app.ts
```

- **core/** – konfiguracja dostępu do Supabase oraz ochrona tras wymagających zalogowania.
- **shared/** – wspólne, „głupie” komponenty UI. Otrzymują dane przez `input()` i nie komunikują się bezpośrednio z API.
- **layout/** – wspólny szkielet widoków po zalogowaniu (nazwa aplikacji, użytkownik, nawigacja), zgodnie z układem opisanym w dokumentacji UX.
- **features/** – obszary funkcjonalne. W katalogu feature’a znajdują się komponenty stron, plik tras (`*.routes.ts`) oraz powiązany serwis i model.
- **app.routes.ts** – główna konfiguracja routingu. Feature’y są ładowane leniwie przez `loadChildren` lub `loadComponent`.
- **app.ts** – główny komponent aplikacji.

Nazwy plików zapisane są z myślnikami, np. `goal-list.ts`. Strony (listy, formularze, szczegóły) odpowiadają za pobieranie danych przez serwis feature’a. Komponenty z `shared/` odpowiadają wyłącznie za prezentację.

## 4. Dobór bibliotek i narzędzi

| Potrzeba | Rozwiązanie | Uzasadnienie |
|---|---|---|
| Budowa interfejsu użytkownika | Angular | Umożliwia tworzenie aplikacji SPA z wykorzystaniem komponentów i gotowych mechanizmów frameworka. |
| Komunikacja z backendem | Supabase | Zapewnia dostęp do bazy danych, uwierzytelniania i przechowywania plików. |
| Obsługa formularzy | Angular Reactive Forms | Ułatwia tworzenie formularzy i walidację danych wprowadzanych przez użytkownika. |
| Zarządzanie stanem | Angular Signals | Umożliwia reaktywne przechowywanie i aktualizowanie danych wykorzystywanych przez komponenty. |
| Komponenty interfejsu | Angular Material i Angular CDK | Dostarczają gotowe elementy interfejsu i narzędzia ułatwiające tworzenie komponentów. |
| Wykresy i wizualizacja danych | Chart.js i ng2-charts | Umożliwiają tworzenie wykresów prezentujących dane aplikacji. |
| Formatowanie kodu | Prettier | Zapewnia spójne formatowanie kodu w całym projekcie. |
| Obsługa operacji asynchronicznych | RxJS | Umożliwia obsługę operacji asynchronicznych i strumieni danych. |

## 5. Zarządzanie stanem i komunikacja

Zarządzanie stanem aplikacji będzie realizowane za pomocą **Angular Signals**. Będą one wykorzystywane do przechowywania i aktualizowania danych potrzebnych w danym feature’u, takich jak lista celów, lista zadań czy informacje o zalogowanym użytkowniku.

Strony w katalogu feature’a odpowiadają za prezentowanie danych i obsługę interakcji użytkownika. Serwis z tego samego katalogu odpowiada za operacje na danych oraz komunikację z Supabase.

Przykładowy przepływ danych podczas pobierania zadań:

1. Użytkownik otwiera widok listy zadań w feature `tasks`.
2. Komponent listy wywołuje metodę `task.service` znajdującego się w tym samym katalogu.
3. Serwis pobiera dane z Supabase.
4. Pobrane dane zostają zapisane w stanie zarządzanym za pomocą Signals.
5. Komponent reaguje na zmianę stanu i aktualizuje wyświetlaną listę.

Komunikacja z backendem będzie obejmować dodawanie, pobieranie, edytowanie i usuwanie celów, zadań oraz materiałów. Operacje na plikach będą realizowane za pomocą Supabase Storage, natomiast ich podstawowe informacje będą przechowywane w bazie danych.

Aplikacja będzie również obsługiwać stany ładowania, błędy oraz sytuacje, w których użytkownik nie posiada jeszcze żadnych danych.