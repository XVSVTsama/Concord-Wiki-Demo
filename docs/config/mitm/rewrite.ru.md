---
description: "Строки перезаписи MITM в Concord: url-rewrite, header-rewrite, body-rewrite, map-local, request-body-mock, $1 и request-head/response-head."
---

# Строки перезаписи {#rewrite}

```text
^https://ads\.example\.com/ reject-dict
```

Хост HTTPS находится в [`hostname`](hostname.md#hostname), устройство доверяет CA. Открытый HTTP не расшифровывается.

## Пять списков {#five-lists}

`url-rewrite`, `header-rewrite`, `body-rewrite`, `map-local`, `request-body-mock`

## Пустые строки и комментарии {#blank-and-comment-lines}

```text
# comment

```

### Порядок выполнения {#execution-order}

**перезапись заголовков запроса → перезапись URL и Map Local → подмена тела запроса → перезапись тела запроса → скрипты запроса**; **перезапись заголовков ответа → перезапись тела ответа → скрипты ответа**

### Первое совпадение {#first-match}

`url-rewrite`, `map-local`, `request-body-mock`. Три вида выше выполняют только первую совпавшую строку.

### Все совпадения {#all-matches}

`header-rewrite`, `body-rewrite`. Два вида выше выполняют все строки в порядке списка. Последующие строки видят то, что изменили предыдущие.

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
http-response ^https://api\.example\.com/ "a b" "c d"
http-request ^https://api\.example\.com/\d+ header-add X-Id "a\"b"
^https://api\.example\.com/config data-type=json data="{"k":1}"
^(?i)https://ads\.example\.com/ reject-dict
```

Строка совпадает, когда её регулярное выражение URL совпадает с любой частью всего URL; `^` ограничивает совпадение началом. Регулярные выражения по умолчанию чувствительны к регистру. `(?i)` означает нечувствительность к регистру.

## $1 {#ref-1}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

Группа захвата 1; пусто, если группа не участвовала в совпадении.

## $2 {#ref-2}

```text
^https://old\.example\.com/([^/]+)/(.*)$ https://new.example.com/$2 header
```

Группа захвата 2; пусто, если группа не участвовала в совпадении.

## ${host} {#ref-name}

```text
^https://(?<host>[^.]+)\.example\.com/ https://example.com/${host} header
```

Содержимое именованной группы захвата `(?<host>…)`

## $& {#ref-amp}

```text
^https://api\.example\.com/.*$ https://new.example.com/$& header
```

Для `$&` весь совпавший текст.

## $0 {#ref-0}

```text
^https://api\.example\.com/.*$ https://new.example.com/$0 header
```

Для `$0` весь совпавший текст.

## $` {#ref-backtick}

```text
^https://api\.example\.com/.*$ https://new.example.com/$` header
```

Текст перед совпадением

## $' {#ref-quote}

```text
^https://api\.example\.com/.*$ https://new.example.com/$' header
```

Текст после совпадения

## $_ {#ref-underscore}

```text
^https://api\.example\.com/.*$ https://new.example.com/$_ header
```

Весь заменяемый текст

## $$ {#ref-dollar}

```text
^https://api\.example\.com/ https://new.example.com/$$ header
```

Буквальный `$`

`header-rewrite`, `body-rewrite`, `map-local`, `request-body-mock`, HTTP-скрипты Соответствующая форма в `url-rewrite` — `url-and-header`.

## request-head {#request-head}

```text
http-request ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." header-add X-Seen yes
```

Могут нести правила запроса и ответа; проверяется по тексту заголовков запроса.

## response-head {#response-head}

```text
http-response ^https://api\.example\.com/ response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

Могут нести правила ответа; проверяется по тексту заголовков ответа.

## Оба условия вместе {#both-head-conditions}

```text
http-response ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

Оба условия могут появляться вместе, и строка выполняется, когда совпадают оба. Каждый вид появляется не более одного раза, имена условий нечувствительны к регистру.

## Текст заголовков {#head-text}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

Строки оканчиваются CRLF, а пустая строка завершает текст.

### Строка запроса {#head-text-request-line}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
```

Строка запроса содержит только метод, путь и версию, без хоста. Хост находится в строке `Host:` сразу после неё.

### Строка статуса {#head-text-status-line}

```text
HTTP/1.1 404 Not Found
```

### Форма имён заголовков {#head-text-header-names}

```text
Content-Type: application/json
```

Имена заголовков имеют форму с заглавной буквы.

## Момент проверки {#head-condition-timing}

В пределах этапа условия по заголовкам каждой строки проверяются по заголовкам в начале этапа. Перезаписи, выполненные раньше в этапе, не меняют заголовки, по которым проверяются последующие строки.
