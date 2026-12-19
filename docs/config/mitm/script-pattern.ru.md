---
description: "Параметры скриптов MITM в Concord: pattern, request-head и response-head."
---

# pattern / request-head / response-head

## pattern {#pattern}

```text
clean = type=http-response,pattern=^https://api\.example\.com/v1/,script-path=clean.js
```

Шаблон URL HTTP-скриптов, обязателен.

### Поиск совпадения {#pattern-search}

Ищет совпадение по полному URL. `^` и `$` — собственные якоря шаблона.

### Регистр {#pattern-case}

Совпадение чувствительно к регистру. `(?i)` делает его нечувствительным к регистру.

### Старые строки {#pattern-legacy}

Старые строки в модулях — исключение; см. [Старые строки](script-legacy.md#legacy).

## request-head {#request-head}

```text
clean = type=http-request,pattern=^https://api\.example\.com/,request-head="^POST ",script-path=clean.js
```

Шаблон условия для заголовков запроса, необязателен.

### Условие совпадения {#request-head-match}

Для `request-head` строка выполняется, когда совпадают и `pattern`, и он. Он совпадает с текстом заголовков запроса.

### Нет совпадения {#request-head-no-match}

Когда он не совпадает, следующий скрипт продолжает проверку.

### Оба HTTP-типа {#request-head-http-types}

Могут писать оба HTTP-типа. В `http-response` он совпадает с заголовками исходного запроса.

### Текст заголовков запроса {#request-head-text}

```text
POST /api/list HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

Для `request-head` окончания строк CRLF и завершающая пустая строка.

## response-head {#response-head}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,response-head=" 200\r\n",script-path=clean.js
```

Шаблон условия для заголовков ответа, необязателен, используется `http-response`.

### Условие совпадения {#response-head-match}

Для `response-head` строка выполняется, когда совпадают и `pattern`, и он.

### Текст заголовков ответа {#response-head-text}

```text
HTTP/1.1 200 OK
Content-Type: application/json

```

Для `response-head` окончания строк CRLF и завершающая пустая строка.
