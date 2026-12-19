---
description: "API среды выполнения MITM в Concord: $script, $environment, $argument, console, $persistentStore, $notification.post, $httpClient и служебные объекты."
---

# $script / $environment / $argument / console / $persistentStore / $notification.post / $httpClient / $utils.ungzip / URL / TextEncoder / btoa / atob

## $script {#runtime-script}

```javascript
$script.name
```

`{name, type, startTime, sessionID, binaryBodyMode}`; `startTime` — момент начала в секундах Unix

## $environment {#environment}

```javascript
$environment.system
```

`{system, 'surge-version', 'surge-build', language, 'device-model'}`

## $argument {#runtime-argument}

```javascript
$argument
```

Значение `argument` или `argument-json` этой строки; при `argument-json=null` отсутствует

## console {#console}

```javascript
console.log($script.name)
```

`log/info/debug/warn/error`; при ручном запуске сохраняется не более 200 строк

## setTimeout {#settimeout}

```javascript
setTimeout(() => {}, 1000)
```

Обратные вызовы по таймеру

## clearTimeout {#cleartimeout}

```javascript
clearTimeout(timer)
```

## $persistentStore {#persistentstore}

Постоянные пары ключ-значение.

### $persistentStore.read(key) {#persistentstore-read}

```javascript
$persistentStore.read("key")
```

Читает строку. Возвращает `null`, когда отсутствует.

### $persistentStore.write(value, key) {#persistentstore-write}

```javascript
$persistentStore.write("value", "key")
```

Пишет строку. `value` равное `null` удаляет.

### Ключ не задан {#persistentstore-no-key}

Без `key` ключом служит имя скрипта.

### Пределы {#persistentstore-limits}

Общий предел 8 MiB. Предел одного значения 4 MiB.

## $notification.post {#notification-post}

```javascript
$notification.post("title", "subtitle", "body")
```

Отправляет уведомление.

### options как строка URL {#notification-options-url}

`options` может быть строкой URL.

### options как объект {#notification-options-object}

`options` может быть объектом с этими ключами: `url`, `open-url`, `openUrl`

## $httpClient {#apis}

```javascript
$httpClient.get("https://api.example.com/", (error, response, body) => {})
```

Скрипт сам делает HTTP-запросы.

### Методы {#httpclient-methods}

`$httpClient.get`, `$httpClient.post`, `$httpClient.put`, `$httpClient.delete`, `$httpClient.head`, `$httpClient.options`, `$httpClient.patch`. Все методы выше имеют форму `(options, callback)`.

### options как строка URL {#httpclient-options-url}

`options` — строка URL.

### options как объект {#httpclient-options-object}

`options` — объект с этими ключами: `url`, `headers`, `body`, `timeout`, `'auto-redirect'`, `'binary-mode'`, `insecure`

### body как объект {#httpclient-body-object}

Объект `body` отправляется как JSON.

### callback {#httpclient-callback}

Обратный вызов — `callback(error, response, body)`. `response` содержит `status`, `statusCode` и `headers`.

### binary-mode {#httpclient-binary-mode}

При истинном `'binary-mode'` `body` — `Uint8Array`. Иначе это строка.

### Перенаправления {#httpclient-redirects}

Следует не более чем за 20 перенаправлениями.

### timeout {#httpclient-timeout}

`timeout` по умолчанию 5 секунд. Ниже 300 — в секундах; при 300 и выше — в миллисекундах.

## $utils.ungzip {#utils-ungzip}

```javascript
$utils.ungzip(data)
```

Распаковывает байты gzip

## URL {#url-object}

```javascript
new URL("https://api.example.com/")
```

Разбор URL и параметры запроса

## URLSearchParams {#urlsearchparams}

```javascript
new URLSearchParams("a=1")
```

## TextEncoder {#textencoder}

```javascript
new TextEncoder()
```

Кодирование и декодирование UTF-8

## TextDecoder {#textdecoder}

```javascript
new TextDecoder()
```

## btoa {#btoa}

```javascript
btoa("text")
```

Кодирование и декодирование Base64

## atob {#atob}

```javascript
atob("dGV4dA==")
```
