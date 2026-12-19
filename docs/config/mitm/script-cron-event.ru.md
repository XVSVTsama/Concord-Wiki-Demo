---
description: "Параметры скриптов MITM в Concord: cronexp, event-name и tag."
---

# Расписание и идентификаторы

## cronexp {#cronexp}

```text
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0 0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0,30 9-17 * * mon-fri",script-path=daily.js
daily = type=cron,cronexp="*/15 * * * *",script-path=daily.js
daily = type=cron,cronexp="0 9 ? * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * jan mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 0",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 7",script-path=daily.js
daily = type=cron,cronexp="0 9 1 * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * mon-fri",script-path=daily.js
```

Выражение моментов выполнения для скриптов `cron`, обязательно. Пять полей: минута час день месяц день недели. При шести полях первое поле — секунды. `*`, `?`, одно значение, список через запятую, диапазон `a-b`, `/шаг`. Месяцы можно писать от `jan` до `dec`, дни недели — от `sun` до `sat`; день недели `0` и `7` — оба воскресенье. Когда ограничены и день, и день недели, совпадение любого из них запускает выполнение. Моменты выполнения следуют местному времени устройства.

## event-name {#event-name}

Имя события, по которому выполняется скрипт `event`, обязательно. `network-changed`, `engine-started`, `profile-reloaded`

## tag {#tag}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
```

Имя старой строки.

### Именованные строки {#tag-named-line}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js
```

### Старая строка без tag {#tag-legacy-omitted}

Когда опущен, имя — имя файла скрипта или значение после типа, как ниже. Типы HTTP, `cron` и `event` используют имя файла скрипта; `generic`, `rule` и `dns` — значение после типа, а без значения — имя файла.

#### http-request {#tag-legacy-http-request}

#### http-response {#tag-legacy-http-response}

#### cron {#tag-legacy-cron}

#### event {#tag-legacy-event}

#### generic {#tag-legacy-generic}

#### rule {#tag-legacy-rule}

#### dns {#tag-legacy-dns}
