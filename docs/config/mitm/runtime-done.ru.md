---
description: "API среды выполнения MITM в Concord: формы результата $done."
---

# $done {#done}

`$done(value)` завершает запуск и даёт результат в форме, зависящей от типа. Берётся результат первого вызова.

строка, `ArrayBuffer` или его представление, объект, как тело JSON

Не-HTTP типы отвечают любым значением JSON.

У всех типов скриптов есть эти объекты:

- `$script`
- `$environment`
- `console`
- `setTimeout`
- `clearTimeout`
- `$persistentStore`
- `$notification.post`
- `$httpClient`
- `$utils.ungzip`
- `URL`
- `URLSearchParams`
- `TextEncoder`
- `TextDecoder`
- `btoa`
- `atob`

`$argument` появляется, только когда скрипт объявил `argument`/`argument-json` и разобранное значение не равно `null` (пустая строка `argument` тоже появляется). `$request` используется для HTTP- и `rule`-скриптов, `$response` — для HTTP-скриптов ответа, `$cronexp` — для скриптов по расписанию, `$event` — для событий, `$domain` — для DNS-скриптов, `$trigger` — только для ручного запуска.

### http-request {#done-http-request}

#### $done({}) {#done-request-empty}

```javascript
$done({})
```

Без изменений, запрос отправляется как обычно

#### $done({url, headers, body}) {#done-request-object}

```javascript
$done({url, headers, body})
```

Изменить URL, заголовки запроса, тело запроса; `path` может заменить `url` и изменить только путь

#### $done("body") {#done-request-body}

```javascript
$done("body")
```

Изменить только тело запроса

#### $done({response: {status, headers, body}}) {#done-request-response}

```javascript
$done({response: {status, headers, body}})
```

Не отправлять запрос, сразу ответить этим ответом; `status` и остальное можно также писать на верхнем уровне

#### $done({abort: true}) {#done-request-abort}

```javascript
$done({abort: true})
```

Прервать запрос

### http-response {#done-http-response}

#### $done({}) {#done-response-empty}

```javascript
$done({})
```

Без изменений, ответ как обычно передаётся клиенту

#### $done({status, headers, body, trailers}) {#done-response-object}

```javascript
$done({status, headers, body, trailers})
```

Изменить код статуса, заголовки ответа, тело ответа, хвосты; `status` можно также писать строкой вида `"HTTP/1.1 404 Not Found"`

#### $done("body") {#done-response-body}

```javascript
$done("body")
```

Изменить только тело ответа

#### $done({abort: true}) {#done-response-abort}

```javascript
$done({abort: true})
```

Прервать ответ

### rule {#done-rule}

```javascript
$done({matched: true})
```

`{matched: true/false}`

### dns {#done-dns}

```javascript
$done({address: "1.2.3.4"})
```

#### address {#done-dns-address}

`{address}` даёт один адрес.

#### addresses {#done-dns-addresses}

`{addresses: [...]}` даёт несколько адресов.

#### ttl {#done-dns-ttl}

Можно включить `ttl`, в секундах.

#### server {#done-dns-server}

`{server}` называет DNS-сервер в виде IP или IP:порт. Порт по умолчанию 53.

#### servers {#done-dns-servers}

`{servers: [...]}` называет несколько DNS-серверов в той же форме, что `server`.

### cron {#done-cron}

```javascript
$done("ok")
```

### event {#done-event}

```javascript
$done("ok")
```

### generic {#done-generic}

```javascript
$done("ok")
```
