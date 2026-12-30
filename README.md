[Карта проекта](docs/project-map.md)

# Calendar · Bitrix24 UI

[![Поддерживается деплой в Битрикс24 Вайбкод](https://img.shields.io/badge/%D0%91%D0%B8%D1%82%D1%80%D0%B8%D0%BA%D1%8124-%D0%92%D0%B0%D0%B9%D0%B1%D0%BA%D0%BE%D0%B4-147D93)](docs/VIBECODE.md#github-actions)

Шаблон календаря на Nuxt и Bitrix24 UI для мебельной мастерской. Диспетчер может планировать замеры и монтажи, переносить выезды и находить события бригады.

[![Calendar — готовый шаблон приложения](screenshots/readme-cover.webp)](https://calendar.templates.bx-shef.by/)

![Nuxt](https://img.shields.io/badge/Nuxt-TypeScript-4B3CD0) ![Node.js](https://img.shields.io/badge/Node.js-24-4B3CD0) [![MIT](https://img.shields.io/badge/license-MIT-4B3CD0)](LICENSE)

[Открыть демо](https://calendar.templates.bx-shef.by/) · [Мобильный экран](screenshots/mobile.png) · [Архитектура, MCP, Skills и промпт для адаптации](AGENTS.md) · [Исходный шаблон](https://github.com/nuxt-ui-templates/calendar/tree/f6ecdc9d7df0179585b07de8b133932e055160c3)

```sh
git clone --branch main https://github.com/bx-shef/b24-ui-template-calendar.git
cd b24-ui-template-calendar
npm ci
npm run dev
```

Для запуска шаблона обязательных переменных окружения нет. 

Рабочее расписание на Nuxt и Bitrix24 UI. В основе лежит Calendar из Nuxt UI. Из исходного приложения перенесены маршруты, разметка четырёх видов, обработчики указателя, редактор встречи, серверные обработчики и очередь изменений без сети. [Открыть календарь](https://calendar.templates.bx-shef.by/) · [Исходная ревизия Nuxt UI](https://github.com/nuxt-ui-templates/calendar/tree/f6ecdc9d7df0179585b07de8b133932e055160c3)

![Календарь, вид месяца](screenshots/desktop.png)

## Работа с расписанием

Нажмите плюс и введите «Замер завтра в 15:00». Проверьте название, время и календарь, добавьте заметку и нажмите Enter. В недельной сетке перетащите встречу за середину, чтобы перенести её, или потяните нижнюю грань, чтобы изменить продолжительность. На телефоне дату и время можно изменить в карточке встречи. В меню календарей можно скрыть группу встреч.

День, неделя, месяц и год имеют собственные адреса. Клавиши D, W, M и Y переключают виды, T возвращает к сегодняшней дате, N создаёт событие. Поиск открывается через Ctrl+K или ⌘K. Даты в русскоязычных фразах быстрого ввода разбирает библиотека chrono-node прямо в браузере.

Сервер Nitro выдаёт одинаковые начальные события всем посетителям. Гость изменяет своё расписание, связанное с cookie. Изменения хранятся в памяти процесса, очищаются при перезапуске и могут быть вытеснены при достижении лимита сессий. Записи этой демонстрации не отправляются в рабочий календарь Битрикс24.

[Недельная сетка](screenshots/week-1440.png) · [Мобильный экран](screenshots/mobile.png)

## Запуск и сборка

Используйте Node.js 24.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm run typecheck
npm run build
node .output/server/index.mjs
```

Демо публикуется Docker-процессом семейства из проверенной ветки `main`. Пункт «О шаблоне» показывает ссылку на сборку. [Инструкция по публикации](https://github.com/bx-shef/b24-ui/tree/main/deploy/templates)

[Все шаблоны](https://b24-ui.bx-shef.by/templates/) · [Dashboard](https://dashboard.templates.bx-shef.by/) · [Editor](https://editor.templates.bx-shef.by/) · [Библиотека UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Иконки](https://b24-icons.bx-shef.by/) · [Календарь Битрикс24](https://www.bitrix24.ru/features/company/calendar/)

## Развёртывание

### Битрикс24 Вайбкод

1. [Настройте доступ к серверу](docs/VIBECODE.md#github-actions) один раз.
2. В GitHub откройте **Actions → Вайбкод → Run workflow** и выберите `main`.
3. После успешного запуска откройте приложение в кабинете Вайбкода.
