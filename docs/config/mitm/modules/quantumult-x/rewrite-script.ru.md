---
description: "Перезапись Quantumult X в MITM Concord: типы script-request-header, script-request-body, script-response-header, script-response-body, script-echo-response и script-analyze-echo-response."
---

# Типы скриптов

## Путь скрипта {#rewrite-script-path}

Первое поле параметра скриптового типа — путь скрипта, обязательный: удалённый URL или относительный путь (вложение модуля); остальные поля, разделённые пробелами, отбрасываются.

## Имя скрипта {#rewrite-script-name}

Имя скрипта — часть пути с именем файла; всё после `?` или `#` в пути в имя не входит.

## `mitm.script` {#rewrite-script-target}

Скрипты попадают в `mitm.script`.

## Внутри одной стадии {#rewrite-script-stage}

Внутри одной стадии выполняется первая строка, у которой совпали и `pattern`, и условие на заголовки; остальные не выполняются.

## body {#rewrite-script-body}

В скрипте `body` — строка, байты, когда не UTF-8.

## bodyBytes {#rewrite-script-bodybytes}

`bodyBytes` в скрипте — `ArrayBuffer`.

## Тайм-аут выполнения {#rewrite-script-timeout}

Тайм-аут выполнения по умолчанию — 5 секунд; дополнительное поле `timeout` в строке скрипта не действует.

## `script-request-header` {#script-request-header}

```text
^https://api\.example\.com/ url script-request-header https://cdn.test/req.js
```

### Путь скрипта {#script-request-header-path}

### Когда выполняется {#script-request-header-when}

Выполняется до отправки запроса, когда пришли заголовки запроса; `$request.body` не появляется.

### Результат `$done` {#script-request-header-done}

Результат `$done` может изменить URL и заголовки запроса; он может также ответить напрямую ответом или прервать запрос.

## `script-request-body` {#script-request-body}

```text
^https://api\.example\.com/ url script-request-body https://cdn.test/req.js
```

### Путь скрипта {#script-request-body-path}

### Когда выполняется {#script-request-body-when}

Выполняется до отправки запроса; полное тело запроса — в `$request.body`; при пустом теле свойство не появляется.

### Результат `$done` {#script-request-body-done}

Результат `$done` может изменить URL, заголовки и тело запроса; он может также ответить напрямую ответом или прервать запрос.

## `script-response-header` {#script-response-header}

```text
^https://api\.example\.com/ url script-response-header https://cdn.test/resp.js
```

### Путь скрипта {#script-response-header-path}

### Когда выполняется {#script-response-header-when}

Выполняется после возврата ответа, когда пришли заголовки ответа; `$response.body` не появляется.

### Объекты контекста {#script-response-header-vars}

В скрипте есть и `$request`, и `$response`; `$request` — исходный запрос, без тела.

### Результат `$done` {#script-response-header-done}

Результат `$done` может изменить код статуса и заголовки ответа; он может также прервать ответ.

## `script-response-body` {#script-response-body}

```text
^https://api\.example\.com/ url script-response-body https://cdn.test/clean.js
```

### Путь скрипта {#script-response-body-path}

### Когда выполняется {#script-response-body-when}

Выполняется после возврата ответа и до передачи клиенту; полное тело ответа — в `$response.body`; при пустом теле свойство не появляется; `$request` — как в `script-response-header`.

### Объекты контекста {#script-response-body-vars}

### Результат `$done` {#script-response-body-done}

Результат `$done` может изменить код статуса, заголовки и тело ответа; он может также прервать ответ.

## `script-echo-response` {#script-echo-response}

```text
^https://api\.example\.com/ping url script-echo-response https://cdn.test/echo.js
```

### Путь скрипта {#script-echo-response-path}

### Когда выполняется {#script-echo-response-when}

Выполняется на фазе запроса, когда пришли заголовки запроса, и скрипт порождает ответ; запрос не идёт вверх по цепочке.

### `$request.body` {#script-echo-response-body}

`$request.body` не появляется.

## `script-analyze-echo-response` {#script-analyze-echo-response}

```text
^https://api\.example\.com/echo url script-analyze-echo-response https://cdn.test/echo.js
```

### Путь скрипта {#script-analyze-echo-response-path}

### Когда выполняется {#script-analyze-echo-response-when}

Выполняется на фазе запроса, и скрипт порождает ответ; запрос не идёт вверх по цепочке.

### Отличие от `script-echo-response` {#script-analyze-echo-response-diff}

Отличается ожиданием полного тела запроса; тело находится в `$request.body`; при пустом теле свойство не появляется.
