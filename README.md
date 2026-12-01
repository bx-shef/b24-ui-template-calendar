# Бригада · Расписание замеров и монтажа

Планировщик мебельной мастерской: проверьте неделю, назначьте замер, перенесите или отмените выезд.

[Открыть демо](https://calendar.templates.bx-shef.by/) · [Возможность Битрикс24: Календарь](https://www.bitrix24.ru/features/company/calendar/)

## Что попробовать

Главная открывает текущий месяц по времени Минска и показывает примеры выездов на ближайшие дни. Кнопка «Сегодня» возвращает к текущей дате.

Выберите выезд в недельной сетке и измените время. Форма позволяет создать или отменить выезд. Изменения действуют в текущем сеансе страницы.

Выберите дату для перехода к нужной неделе. Кнопка «Назначить выезд» открывает форму. Выберите встречу в расписании или списке для переноса или отмены.

Режим и выбранная дата входят в адрес, например `/month/2026-11-23`. Выберите месяц в годовом обзоре, затем день для просмотра выездов.

## Запуск

Node.js 24, Nuxt с серверным рендерингом, компоненты Bitrix24 UI. Для демо не нужны токены, портал или персональные данные.

```sh
npm ci
npm run dev
```

Проверка перед публикацией:

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

Production-сервер запускается командой `node .output/server/index.mjs`.

## Предпросмотр

![Расписание замеров и монтажа](screenshots/desktop.png)

[Мобильный экран](screenshots/mobile.png) · [Описание для поисковых ассистентов](https://calendar.templates.bx-shef.by/llms.txt)

## Источники и другие примеры

[Исходный шаблон](https://github.com/nuxt-ui-templates/calendar/tree/f6ecdc9d7df0179585b07de8b133932e055160c3)

[Классная комната](https://starter.templates.bx-shef.by/) · [Дело и слово](https://starter-vue.templates.bx-shef.by/) · [Лавка заказов](https://dashboard.templates.bx-shef.by/) · [Контур мебели](https://dashboard-vue.templates.bx-shef.by/) · [Смена](https://docs.templates.bx-shef.by/) · [Форма дерева](https://landing.templates.bx-shef.by/) · [Маршрут](https://saas.templates.bx-shef.by/) · [Стол сервиса](https://chat.templates.bx-shef.by/) · [Методическая](https://chat-vue.templates.bx-shef.by/) · [Практика](https://editor.templates.bx-shef.by/)

[UI](https://b24-ui.bx-shef.by/) · [JS SDK](https://b24-js-sdk.bx-shef.by/) · [Icons](https://b24-icons.bx-shef.by/)

## Сборка и статистика

Меню «О шаблоне» ведёт в каталог и к запуску GitHub Actions, собравшему образ. В самостоятельной копии значения берутся из `template-build.json`. В каталоге staging CI формирует этот файл перед сборкой.

Публичные идентификаторы счётчиков задаются переменными GitHub Actions `TEMPLATES_GA4_ID` и `TEMPLATES_METRIKA_ID`. В локальной копии им соответствуют поля `ga4` и `metrika` в `template-build.json`. Пустые значения отключают интеграции. Посетитель может включить сбор событий и отозвать согласие в меню «О шаблоне». Счётчики получают тип маршрута, название действия, идентификатор шаблона и SHA сборки. Поля форм, текст документов, параметры URL и идентификаторы диалогов исключены.
