# Задачи {#task}

```text
<выражение cron> <скрипт>[,параметры…]
event-network <скрипт>[,параметры…]
event-interaction <скрипт>[,параметры…]
```

### Скрипт {#script}

Скрипт — удалённый URL или относительный путь (вложение модуля); он берётся как часть до первой запятой.

### Параметры {#parameters}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

Параметры после скрипта — пары `имя=значение` через запятую; имена параметров не зависят от регистра и оцениваются в порядке появления.

### `mitm.script` {#task-target}

Задачи попадают в `mitm.script`; тайм-аут выполнения — 60 секунд.

## `cron` {#cron}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
0 0 9 * * mon-fri https://cdn.test/weekday.js
```

### Выражение из пяти полей {#cron-five}

```text
<минута> <час> <день> <месяц> <день недели> <скрипт>
```

### Выражение из шести полей {#cron-six}

```text
<секунда> <минута> <час> <день> <месяц> <день недели> <скрипт>
```

### Символы полей {#cron-chars}

Поля состоят только из букв, цифр и `*?/,-#`.

### Формы полей {#cron-forms}

Поле может быть `*`, `?`, одним значением, списком через запятую, диапазоном `a-b` или шагом `/шаг`.

### Имена месяцев и дней недели {#cron-names}

```text
0 9 * jan * https://cdn.test/daily.js
0 9 * * mon-fri https://cdn.test/weekday.js
```

Месяцы можно писать от `jan` до `dec`; дни недели можно писать от `sun` до `sat`.

### `0` и `7` дня недели {#cron-sunday}

`0` и `7` дня недели — оба воскресенье.

### Форма скрипта {#cron-script}

Скрипт содержит `.js` или `://`.

### Если опущено {#cron-omitted}

Выражение и скрипт обязательны; времени по умолчанию нет.

### Вид `cron` {#cron-kind}

Попадает в вид `cron` в `mitm.script`; выполняется по расписанию в местном времени устройства.

### Ограничены день и день недели {#cron-day-weekday}

Когда ограничены и день, и день недели, совпадение любого запускает задачу.

### Пока устройство спало {#cron-sleep}

Если устройство проспало несколько моментов, при пробуждении задача выполняется один раз.

### Предыдущий запуск не закончился {#cron-overlap}

Если предыдущий запуск не закончился, этот пропускается.

### `$cronexp` {#cron-cronexp}

В скрипте `$cronexp` — выражение cron этой строки как записано.

### Ручной запуск {#cron-manual}

Задачи этого вида можно также запускать вручную.

## `event-network` {#event-network}

```text
event-network https://cdn.test/on-network.js, tag=Network
```

### Начало строки {#event-network-head}

`event-network` без учёта регистра.

### Если опущено {#event-network-omitted}

Для `event-network` скрипт обязателен.

### Вид `event` {#event-network-kind}

Попадает в вид `event` в `mitm.script`; событие — `network-changed`.

### При изменении сети {#event-network-run}

Выполняется при изменении сети; `$event.name` в скрипте — имя события.

### Ручной запуск {#event-network-manual}

Задачи этого вида можно также запускать вручную; при ручном запуске `$event.name` равен `"manually"`.

## `event-interaction` {#event-interaction}

```text
event-interaction https://cdn.test/manual.js, tag=Manual
```

### Начало строки {#event-interaction-head}

`event-interaction` без учёта регистра.

### Если опущено {#event-interaction-omitted}

Для `event-interaction` скрипт обязателен.

### Вид `generic` {#event-interaction-kind}

Попадает в вид `generic` в `mitm.script`.

### Ручной запуск {#event-interaction-run}

Выполняется при ручном запуске по имени задачи; при ручном запуске `$trigger` равен `"button"`.

### Имя задачи {#event-interaction-name}

Имя задачи даёт параметр `tag`; без него — имя файла скрипта.

## `tag` {#tag}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### Значение {#tag-value}

Значение — отображаемое имя задачи, текст после `tag=` до следующей запятой; значение может содержать `=`.

### По умолчанию {#tag-default}

По умолчанию — имя файла скрипта, часть пути скрипта с именем файла; всё после `?` или `#` в пути в имя не входит.

### Использование имени {#tag-use}

### Записан пустым {#tag-empty}

Пустой `tag` оставляет именем имя файла скрипта.

### Записан несколько раз {#tag-repeated}

При нескольких записях действует последнее непустое значение.

### Регистр имени параметра {#tag-case}

## `enabled` {#enabled}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

### `false` {#enabled-false}

`false` без учёта регистра выключает; другие значения соответствуют включённому состоянию.

### По умолчанию {#enabled-default}

По умолчанию включено.

### Когда выключено {#enabled-disabled}

При `enabled=false` задача этой строки выключена; она не входит в список выполнения `mitm.script`.

### Позиция относительно `tag` {#enabled-position}

```text
0 9 * * * https://cdn.test/daily.js, enabled=false, tag=Daily
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

Параметры оцениваются в порядке появления; этот параметр действует одинаково до или после `tag`.

### Регистр имени параметра {#enabled-case}
