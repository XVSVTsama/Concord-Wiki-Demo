---
description: "Скрипты MITM в Concord: устаревшие строки http-request, cron и network-changed."
---

# `http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true` {#legacy}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
cron 0 9 * * * script-path=daily.js,tag=daily
network-changed script-path=net.js,tag=net
```

`tag` даёт имя, а параметры те же, что в именованных строках.

### Значение HTTP-типа {#legacy-http-value}

Значение HTTP-типов — `pattern`.

### Значение cron {#legacy-cron-value}

Несколько полей значения `cron` вместе образуют `cronexp`.

### Значение event {#legacy-event-value}

Значение `event` — имя события.

### network-changed {#legacy-network-changed}

`network-changed` в начале строки равен событию `network-changed` типа `event`.

### Регистр шаблона URL {#legacy-pattern-case}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean
```

В старых HTTP-строках в модулях шаблон URL нечувствителен к регистру. В собственных старых строках конфигурации шаблон URL чувствителен к регистру.
