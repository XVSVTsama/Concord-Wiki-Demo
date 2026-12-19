---
description: "Перезапись Quantumult X в MITM Concord: типы request-body, response-body, jsonjq-request-body и jsonjq-response-body."
---

# `request-body` / `response-body` / `jsonjq-request-body` / `jsonjq-response-body`

## `request-body` {#request-body}

```text
^https://api\.example\.com/login url request-body "password":"[^"]*" request-body "password":""
```

### Пробелы {#request-body-spaces}

### Если опущено {#request-body-omitted}

### Направление запроса `mitm.body-rewrite` {#request-body-target}

Попадает в направление запроса `mitm.body-rewrite`; выполняется на стадии перезаписи тела запроса; выражение и замена могут содержать пробелы, замена может быть пустой.

### Позиция стадии {#request-body-stage}

Стоит после перезаписи URL и Map Local; стоит до скриптов запроса.

### Область замены {#request-body-scope}

Выражение делает замену по телу запроса; заменяются все совпадения, а замена может ссылаться на группы захвата.

### `^`, `$` и `.` {#request-body-anchors}

`^` и `$` совпадают с началами и концами строк; `.` не переходит через строки.

### Сжатое тело {#request-body-compressed}

Сжатое тело участвует в декодированном виде; переписанное тело — текст UTF-8 без `Content-Encoding`.

### Порядок выполнения {#request-body-order}

## `response-body` {#response-body}

```text
^https://api\.example\.com/ url response-body "ad":true response-body "ad":false
```

### Пробелы {#response-body-spaces}

### Если опущено {#response-body-omitted}

### Направление ответа `mitm.body-rewrite` {#response-body-target}

Попадает в направление ответа `mitm.body-rewrite`; выполняется на стадии перезаписи тела ответа.

### Позиция стадии {#response-body-stage}

Стоит после перезаписи заголовков ответа; стоит до скриптов ответа.

### Область замены {#response-body-scope}

Выражение делает замену по телу ответа; в остальном — как `request-body`.

## `jsonjq-request-body` {#jsonjq-request-body}

```text
^https://api\.example\.com/track url jsonjq-request-body del(.device_id)
```

### Выражение jq {#jsonjq-request-body-expr}

Значение — одно выражение jq, весь текст после типа, может содержать пробелы; когда всё выражение обёрнуто в пару одинарных или двойных кавычек, кавычки снимаются.

### Если опущено {#jsonjq-request-body-omitted}

Выражение обязательно; выражения по умолчанию нет.

### Форма jq направления запроса `mitm.body-rewrite` {#jsonjq-request-body-target}

Попадает в форму jq направления запроса `mitm.body-rewrite`; выполняется на стадии перезаписи тела запроса.

### Тело {#jsonjq-request-body-body}

Тело запроса — одно значение JSON; первое значение, выданное выражением, становится новым телом.

### Без вывода {#jsonjq-request-body-no-output}

Без вывода тело остаётся как было.

### Порядок выполнения {#jsonjq-request-body-order}

## `jsonjq-response-body` {#jsonjq-response-body}

```text
^https://api\.example\.com/ url jsonjq-response-body del(.ads)
```

### Выражение jq {#jsonjq-response-body-expr}

### Если опущено {#jsonjq-response-body-omitted}

### Форма jq направления ответа `mitm.body-rewrite` {#jsonjq-response-body-target}

Попадает в форму jq направления ответа `mitm.body-rewrite`; выполняется на стадии перезаписи тела ответа.

### Тело {#jsonjq-response-body-body}

Тело ответа — одно значение JSON; первое значение, выданное выражением, становится новым телом; выражение, опущение и отсутствие вывода — как в `jsonjq-request-body`.

### Без вывода {#jsonjq-response-body-no-output}

### Порядок выполнения {#jsonjq-response-body-order}
