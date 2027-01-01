# Web3D Kit · Web3D Starter

**Соберите интерактивную страницу из модели Blender.** Перетащите автономный GLB в Studio, настройте освещение, цвет и движение камеры. Скачайте готовый сайт с собственным просмотрщиком. Модель обрабатывается локально в браузере.

[Инструкция по Studio](docs/studio.ru.md) · [Открыть Studio после запуска](http://127.0.0.1:4173/web3d-starter/studio/)

![Интерфейс Studio с настройками освещения, материалов и движения камеры](docs/media/studio.webp)

[Мобильная версия](docs/media/studio-mobile.webp)

**Выберите модель.** Откройте [локальную галерею](http://127.0.0.1:4173/web3d-starter/gallery/), смените цвет дисков купе или разберите часы на слои. Скачайте исходный GLB или откройте модель в Studio для настройки. [Описание шести примеров](docs/gallery.md).

![Модель телефона Axis в галерее и кнопки смены ракурса](docs/media/gallery.webp)

[Открыть демо](https://mkostoev10-hue.github.io/web3d-kit/) · [Пример с GLB](https://mkostoev10-hue.github.io/web3d-kit/example/) · [Примеры кода](docs/recipes.md)

[English](README.md) · [Руководство разработчика](docs/guide.md) · [Как внести вклад](CONTRIBUTING.md)

Ссылки на демо выше ведут к опубликованной версии. Новые функции доступны в локальной сборке. Studio и экспортированный сайт используют Three.js и обычный JavaScript. В первом примере с камерой анимацией объектива управляет GSAP.

[![Проверки на Windows и Ubuntu](https://github.com/mkostoev10-hue/web3d-kit/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/mkostoev10-hue/web3d-kit/actions/workflows/checks.yml)
[![Код под MIT](https://img.shields.io/badge/code-MIT-242424)](LICENSE)
[![Node.js от 22](https://img.shields.io/badge/Node.js-22%2B-35774a)](package.json)
[![Тесты Playwright](https://img.shields.io/badge/tests-Playwright-385997)](playwright.config.js)

![Камера Kino 35 в браузере, выбран серебристый корпус](docs/media/desktop.webp)

## Быстрый запуск

Установите [Node.js](https://nodejs.org/) версии 22 или новее вместе с npm. Если исходники уже скачаны, откройте их папку в терминале и начните с `npm ci`.

```sh
git clone https://github.com/mkostoev10-hue/web3d-kit.git
cd web3d-kit
npm ci
npm run dev
```

Откройте [Kino 35](http://127.0.0.1:4173/web3d-starter/) или [минимальный пример](http://127.0.0.1:4173/web3d-starter/example/index.html). Сервер доступен только на этом компьютере. После правок выполните `npm run build` во втором терминале и обновите вкладку. Автоматической пересборки нет.

## Инструменты версии 1.3

Первая команда создаст проект в новой папке. Для запуска откройте её и выполните `npm ci` и `npm run dev`. Остальные две команды запускаются из исходной папки набора.

```sh
node packages/create-web3d-kit/cli.mjs ../my-scene
npm run glb -- inspect models/kino.glb
npm run glb -- optimize models/kino.glb models/kino-small.glb
```

[Генератор](packages/create-web3d-kit/README.md) работает локально, без публикации в npm. [Оптимизатор](docs/optimization.md) записывает отдельную копию GLB. Откройте её в Studio и сравните с оригиналом.

- [Дополнение Blender](integrations/blender/README.md) экспортирует выбранные объекты в текущем кадре.
- [Компонент React с типами TypeScript](integrations/react/README.md) встраивает готовый просмотрщик через iframe.
- [Пример Next.js](integrations/next/README.md) поддерживает демонстрационную камеру и ваш экспорт из Studio.

## Что попробовать

- **Поверните камеру.** Перетаскивайте модель мышью или проведите пальцем по горизонтали. Для клавиатуры выберите модель клавишей Tab, затем используйте стрелки и Home.
- **Измените отделку.** Сравните серебристый, графитовый и оранжевый корпус. При повороте заметно, как студийный свет отражается в металле и стекле.
- **Рассмотрите объектив.** Прокрутка раздвигает три секции вдоль оптической оси. При включённом уменьшении движения виды переключаются сразу. Без WebGL 2 доступны снимок и текст.

<details>
<summary>Посмотреть запись работы в браузере, около 12 секунд (GIF)</summary>

![Вращение камеры, смена цвета и разборка объектива](docs/media/tour.gif)

</details>

[Мобильный экран](docs/media/mobile.webp) · [Разборка объектива](docs/media/assembly.webp)

## С чего начать свой сайт

| Задача                                             | Где смотреть                                                    |
| -------------------------------------------------- | --------------------------------------------------------------- |
| Показать модель из Blender с управлением ползунком | [Минимальный просмотрщик](example/viewer.js)                    |
| Сделать конфигуратор материалов                    | [Выбор цвета](index.html) и [настройки PBR](studio.js)          |
| Показать устройство продукта                       | [Траектория камеры](studio.js) и [привязка к прокрутке](app.js) |
| Изменить геометрию Kino 35                         | [Генератор](scripts/model.mjs) и [руководство](docs/guide.md)   |

В `models/` лежат авторская GLB-модель и резервное изображение, в `fixtures/` находится куб из Blender. В [assets.json](assets.json) собраны ссылки на дополнительные ресурсы CC0. Демо загружает модели и библиотеки локально и использует системные шрифты.

## Сборка и тесты

```sh
npm run build
npm run preview
```

В `dist/` попадают только перечисленные в сборщике файлы и нужные модули npm. Сайт работает в подкаталоге. Перед публикацией прочтите [инструкции для GitHub Pages](docs/release.md).

Для каждой версии Playwright один раз установите браузеры. На Windows выполните следующие команды.

```sh
npx playwright install --no-shell chromium firefox webkit
npm run check
```

На Ubuntu используйте среду, где разрешена установка системных пакетов браузеров.

```sh
npx playwright install --with-deps --no-shell chromium firefox webkit
CI=true LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a npm run check
```

`npm run check` запускает Biome, сборку, тесты канонических адресов и Playwright на отдельном порту. Для самостоятельного запуска `npm test` нужна готовая сборка. Проверяются пиксели WebGL, просмотрщик, клавиатура, ошибки браузера, сенсорное управление в эмуляции и режим без WebGL.

## Проект

[Разработчики](CONTRIBUTORS.md) · [Релизы](https://github.com/mkostoev10-hue/web3d-kit/releases)

[Изменения](CHANGELOG.md) · [Планы](ROADMAP.md) · [Безопасность](SECURITY.md) · [Правила общения](CODE_OF_CONDUCT.md)

На собственный код, модель камеры и снимки распространяется [MIT](LICENSE). Three.js использует MIT. Для GSAP действуют [отдельные условия](THIRD_PARTY.md), особенно важные для разработчиков визуальных конструкторов анимаций.
