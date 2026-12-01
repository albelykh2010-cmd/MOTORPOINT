# Визуальные материалы MOTORPOINT

Multi Step Form: https://21st.dev/@infiniterraetincelle/components/multi-step-form.
Исходник не получен: 21st вернул `retrieval_limit_reached`, публичный registry URL
автора — 404. `src/components/ui/multi-step-form.tsx` — самостоятельная реализация
паттерна по публичному демо: прогресс, кликабельные шаги и направленные переходы.
Существующие правила расчёта, календарь и локальная запись сохранены.

Tree Nav — адаптация структуры и spring-маркера Arihant Jain / Spectrum UI:
https://21st.dev/@arihantcodes_1f7b8c4d/components/tree-nav,
исходный реестр https://ui.spectrumhq.in/r/tree-nav.json.
Файл `src/components/ui/tree-nav.tsx`; оболочка с появлением при прокрутке,
наведении и фокусе — `ScrollSectionLabel.tsx`; оформление — `src/compact.css`.

Hardware Hero — Clevision (MIT), https://21st.dev/@clevision/components/forge-hardware-hero.
Адаптированы типографические анимации и появление логотипа. Световой WebGL-фон
и частицы позднее удалены по просьбе пользователя.
Демонстрационные инструменты и шрифты не импортированы; фото — существующее `hero.webp`.

Perspective Gallery — Ashish Sharma / Caliper UI, MIT,
https://21st.dev/@sarmaasis/components/perspective-gallery.
Адаптация: `src/components/ui/perspective-gallery.tsx`, CSS рядом.
Вместо демонстрационных градиентов использованы четыре существующих фото оборудования.
Увеличение связано с `PhotoViewer`; сохранены описания, русские подписи и reduced motion.

Feature 08 (Mohammad Shehadeh / Hirael, MIT) адаптирован для четырёх преимуществ
в разделе «Сначала смета. Затем работа.». Исходник: https://hirael.com/r/feature-08.json.
Компонент и стили: `src/components/ui/feature-08.tsx` и `feature-08.css`.
Сохранены направляющие, перекрестия и spotlight; тексты и палитра — MOTORPOINT.

Для кейсов и оснащения добавлены варианты `*-480.webp` и `*-800.webp` (Sharp, WebP quality 85).
Они используются через srcset/sizes, оригиналы сохранены для галереи. Фото `work-brakes`
также используется в интерактивном разборе тормозного механизма с текстовыми пояснениями.

## Новые фотографии кейсов после согласованного ревью

Актуальные файлы: `work-oil.webp`, `work-suspension.webp`, `work-brakes.webp`,
`work-tires.webp`. Четыре отдельные генерации imagegen: замена масляного фильтра,
осмотр подвески, проверка тормозного механизма и балансировка колеса. Они не дублируют
кадры оснащения или услуг. Бренды и узнаваемые модели автомобилей исключены.
Оптимизация: WebP, ширина 1400 px, качество 88; исходники сохраняются отдельно.

Общее задание: Photorealistic editorial photograph for MOTORPOINT automotive service
concept. Modern organized graphite workshop, navy workwear, blue workshop equipment
softly out of focus, cool natural daylight and restrained warm work lights, realistic
mechanical geometry, premium but practical and candid. Landscape 3:2. No text, logos,
badges, watermarks, grime on clothing or identifiable car brands. One photograph only.
Для каждого кадра отдельно описан соответствующий процесс. Это иллюстрации, а не
документальные фотографии заказов перечисленных моделей.

Все изображения созданы встроенным imagegen специально для вымышленного сервиса. Они служат визуализацией, а не фотографическим подтверждением реальных работ или идентичностей. Проектные файлы сохранены в `public/images/`; внешняя папка генерации не требуется для запуска.

## Визуальное направление

Графит `#121417`, вторичная поверхность `#1D2127`, сталь `#343A43`, янтарь `#FFB547`, светлый текст `#F5F6F8`, приглушённый текст `#A7AEB9`. Benzin Medium для логотипа и H1, Benzin Bold для H2, Montserrat для прикладного интерфейса. После правки по пользовательскому референсу шапка расположена отдельно над фотографией; у фотографии небольшие поля, двухстрочный заголовок слева, основная кнопка и подчёркнутое вторичное действие. Палитра остаётся тёмной. Межбуквенное расстояние заголовков 0.015em, межсловное — 0.025em. Ниже — компактные преимущества, фотокаталог, двухколоночный калькулятор, прайс, история мастерской и функциональная запись. Композиция выровнена по левой стороне, основной рабочий контейнер 1280 px. Акцент — содержание кадра и типографика; без декоративных показателей, неона и стекла.

## Итоговые задания генерации

### Hero

Photorealistic professional automotive advertising photograph, landscape 3:2. Graphite grey ordinary modern sedan in a spacious independent contemporary service workshop with charcoal concrete walls, organized tools and hydraulic lifts, natural cool daylight with restrained warm practical light. Camera at headlight height, three-quarter front view, car on the right half facing left. Left half shows dim detailed uncluttered workshop space for white website heading. Car at ground level, accurate proportions and mechanical details. No people, text, numbers, watermark or recognizable logos. No neon, collage or illustration; natural exposure on the right.

Файлы: `hero.webp`, `hero-mobile.webp`. Мобильный вариант оптимизирован по размеру и кадрируется CSS под экран.

### Мастерская и работы

Professional photographic contact sheet, strict 2×2 grid, no gaps, borders, text or logos. Same contemporary independent workshop: charcoal walls, blue lifts, dark tool cabinets, cool daylight, warm task lights. Top left: diagnostic laptop without readable text beside open car hood. Top right: mechanic in navy workwear pouring oil from plain bottle into engine bay, believable hands. Bottom left: architectural workshop interior with grey car on blue hydraulic lift. Bottom right: realistic brake disc, caliper and hub with wheel removed. Documentary photography, consistent neutral slate and steel color grade.

Файлы: `diagnostics.webp`, `maintenance.webp`, `workshop.webp`, `brakes.webp`. `case-1.webp`–`case-4.webp` — иллюстративные кадры процессов из той же серии, не документальные фотографии указанных моделей и заказов.

### Команда

Professional photographic contact sheet, strict four equal horizontal columns, no gutters, borders or text. Four different fictional Russian automotive workshop staff, centered chest-up: approachable 38-year-old dark-haired man with subtle beard and clipboard; 32-year-old short brown-haired clean-shaven mechanic; 42-year-old salt-and-pepper-haired diagnostician; 30-year-old dark-haired mechanic with short beard. Same navy workwear, charcoal workshop background, soft-focus equipment, daylight from right, restrained warm lights. Honest expressions, no caps, badges, branding or logos.

Файлы: `team-1.webp`–`team-4.webp`. Персонажи вымышленные, опыта от лица реальных сотрудников не заявляется.

## Подготовка

`scripts/images.mjs` принимает пути к трём исходным PNG, выделяет кадры контактных листов и оптимизирует их с помощью Sharp. Все итоговые файлы уже включены. Для повторной подготовки:

```sh
node scripts/images.mjs /path/to/hero.png /path/to/details.png /path/to/team.png
```

Иконки — Lucide, ISC License. Карта — Яндекс Карты, встроенный iframe с сохранённым интерфейсом и атрибуцией Яндекса. Шрифты — пользовательские файлы из папок Benzin и Montserrat; условия описаны в README.

После дизайн-ревью кейсы используют кадры, соответствующие виду работ:
`maintenance.webp`, `equipment-2.webp`, `brakes.webp`, `equipment-3.webp`.
Изображение в карточке и увеличенном просмотре совпадает. Это иллюстрации процессов,
а не документальные снимки конкретных автомобилей из описаний.

## Обновление блока оборудования

### Портреты по пояс

Финальная редакция сделана встроенным imagegen: на всех четырёх портретах очищены комбинезоны и брюки от пятен, пыли и следов масла. Сохранены лица, позы, естественные складки ткани, тёмно-синий цвет и кадрирование. Чистые варианты заменяют `public/images/team-waist-1.webp`–`team-waist-4.webp`.

Промпт редактирования: Edit only clothing cleanliness in the four-panel fictional mechanic team photo. Preserve faces, identities, poses, body proportions, waist-up framing, hands, workshop, panel layout and lighting. Make all navy uniforms impeccably clean and freshly laundered: remove oil stains, grey smudges, dirt, dust and discoloration from jackets, shirts and trousers. Retain realistic cotton weave and folds. Make the fourth man's cloth clean and neatly folded. No logos or text.

Новые файлы: `public/images/team-waist-1.webp`–`team-waist-4.webp`. Встроенный imagegen редактирует исходный контактный лист команды, сохраняя лица и униформу. Подготовка: `scripts/team-waist-images.mjs /path/to/sheet.png`. Вёрстка сохраняет портретное соотношение 3:4 без обрезания корпуса.

Итоговое задание: Edit the fictional team reference into a strict 2 by 2 contact sheet, four equal portrait panels, no text. Preserve the same four fictional men, facial likeness, navy uniforms, natural workshop lighting and graphite background. Waist-up environmental portraits: complete head with headroom, both shoulders, arms and torso to the belt visible; head occupies only the upper quarter. First man holds clipboard at waist; second has hands loosely at waist; third has arms crossed; fourth holds a workshop cloth at waist. No brands or writing. Natural documentary photography.

Большой кадр «Визуализация мастерской» удалён из секции о сервисе. Добавлены `public/images/equipment-1.webp`–`equipment-4.webp`, созданные встроенным imagegen. Каждый кадр открывается в доступном диалоге увеличения. Подготовка: `scripts/equipment-images.mjs /path/to/contact-sheet.png`.

Итоговый промпт: Professional photorealistic automotive workshop contact sheet, strict 2x2 grid, four equal square photographs, no gutters or text. Same independent modern workshop with graphite walls, blue hydraulic lifts, daylight, organized tools, natural steel and navy palette, accurate mechanical details. Top left: diagnostic laptop with no readable text beside open hood and engine. Top right: grey sedan safely elevated on blue two-post hydraulic lift. Bottom left: professional tire changing and wheel balancing machines. Bottom right: comfortable customer waiting area overlooking service bays through glass, charcoal lounge chairs, wooden table, coffee machine and daylight. No people, logos or watermarks; consistent light and color.

Размер и кадрирование hero сохранены. Для того, чтобы следующий заголовок не появлялся при открытии страницы, контейнер `hero-stage` занимает остаток первого viewport под шапкой; фотография не растягивается на дополнительную высоту.
