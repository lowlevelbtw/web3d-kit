# Gallery · Six interactive product demos

[По-русски](#галерея-примеров) · [Studio guide](studio.md) · [Project setup](../README.md)

Run `npm ci` once and `npm run dev` in the project folder. Open the [local gallery](http://127.0.0.1:4173/web3d-starter/gallery/) and pick a thumbnail. Each link below opens a specific model on the same local server.

- [Watch](http://127.0.0.1:4173/web3d-starter/gallery/?model=watch) — pull the assembly apart with the slider.
- [Car](http://127.0.0.1:4173/web3d-starter/gallery/?model=car) — compare body colors at the same angle.
- [House](http://127.0.0.1:4173/web3d-starter/gallery/?model=house) — switch between camera positions.
- [Sneaker](http://127.0.0.1:4173/web3d-starter/gallery/?model=sneaker) — compare finishes under the same lighting.
- [Headphones](http://127.0.0.1:4173/web3d-starter/gallery/?model=headphones) — turn on rotation, then drag to inspect the ear cups.
- [Phone](http://127.0.0.1:4173/web3d-starter/gallery/?model=phone) — compare the front and back, then try rotation on scroll.

**Edit in Studio** opens the original preset. Make the changes you want to keep in Studio, then [download the site](studio.md#first-export). **Download GLB** saves just the original model. The gallery controls stay in the gallery.

To customize the presets in code, start with the [catalog](../studio/catalog.mjs). The `model` parameter selects a catalog ID. For your own file, use **Import GLB** in Studio.

## Галерея примеров

В папке проекта один раз выполните `npm ci`, затем `npm run dev`. Откройте [галерею](http://127.0.0.1:4173/web3d-starter/gallery/) и выберите миниатюру. Ссылки выше откроют нужную модель на локальном сервере.

- **Часы** — раздвиньте детали ползунком.
- **Автомобиль** — сравните цвета кузова с одного ракурса.
- **Дом** — переключайте точки обзора.
- **Кроссовок** — сравните отделку при одинаковом освещении.
- **Наушники** — включите вращение и поверните модель вручную, чтобы рассмотреть чашки.
- **Телефон** — посмотрите на переднюю и заднюю панели, затем попробуйте вращение при прокрутке.

**Edit in Studio** открывает модель с исходными настройками. Внесите нужные изменения в Studio и [скачайте сайт](studio.ru.md#первый-экспорт). **Download GLB** сохраняет только исходную модель. Настройки и кнопки галереи в архив не переходят.

Для изменения примеров в коде откройте [каталог](../studio/catalog.mjs). Параметр `model` выбирает идентификатор из каталога. Для своего файла используйте **Import GLB** в Studio.
