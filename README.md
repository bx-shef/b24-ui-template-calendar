[Карта проекта](docs/project-map.md)

# Calendar · Bitrix24 UI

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

## Деплой в Битрикс24 Вайбкод

Для шаблона `calendar` используйте профиль `catalog`. Добавьте его в корневой `vibecode.json`, сохранив другие профили, и закоммитьте файл. GitHub Action читает конфигурацию из HEAD.

```json
{
  "catalog": {
    "runtime": "node24",
    "directory": ".output",
    "start": "node server/index.mjs",
    "healthPath": "/"
  }
}
```

На Linux с Node.js 24 выполните `npm ci` и `npm run build`. В корень архива попадает содержимое `.output`. Из корня архива сервер запускается командой `node server/index.mjs` на порту 3000.

[Скопируйте workflow из Starter](https://github.com/bx-shef/b24-ui-template-starter/blob/343b5c5d4dae949ec00beeef75dd35ca901beb8b/docs/VIBECODE.md#пример-workflow-для-каталога). Сначала проверьте упаковку с выключенным `deploy`. Для отправки в приватное приложение Galaxy укажите VIBE_SERVER_ID и передайте VIBE_API_KEY и полный VIBE_ENV_JSON только защищённому шагу публикации. При обновлении укажите версию снимка в `base`.

После публикации проверьте `/`. Введите текст в форме события и проверьте, что он виден в форме.

[Быстрый старт](https://vibecode.bitrix24.tech/docs/quickstart) · [Deploy API](https://vibecode.bitrix24.tech/docs/infra/deploy/deploy) · [Секреты приложения](https://vibecode.bitrix24.tech/docs/applications/app-secrets)
