---
description: "API среды выполнения MITM в Concord: объекты $request и $response."
---

# Объекты запроса и ответа {#request-response}

### $request {#request-object}

`$request` HTTP-скрипта.

#### url {#request-url}

```javascript
$request.url
```

Полный URL

#### method {#request-method}

```javascript
$request.method
```

Метод запроса

#### headers {#request-headers}

```javascript
$request.headers
```

Заголовки запроса, форма — см. `full-header-mode`

#### id {#request-id}

```javascript
$request.id
```

Идентификатор этого запроса

#### scheme {#request-scheme}

```javascript
$request.scheme
```

Схема.

#### path {#request-path}

```javascript
$request.path
```

Путь со строкой запроса.

#### body {#request-body}

```javascript
$request.body
```

Тело запроса, появляется только для `http-request` при `requires-body=true` и непустом теле

### $response {#response-object}

`$response` скрипта `http-response`.

#### status {#response-status}

```javascript
$response.status
```

Код статуса.

#### statusCode {#response-statuscode}

```javascript
$response.statusCode
```

Код статуса, одинаковый со `status`.

#### headers {#response-headers}

```javascript
$response.headers
```

Заголовки ответа, форма — см. `full-header-mode`

#### body {#response-body}

```javascript
$response.body
```

Тело ответа, появляется только при `requires-body=true` и непустом теле

#### trailers {#response-trailers}

```javascript
$response.trailers
```

Хвосты ответа, появляются только когда полное тело прочитано и они есть

### $request {#rule-request}

`$request` типа `rule` — сведения о соединении. Недоступные пункты — `null`.

#### hostname {#rule-hostname}

```javascript
$request.hostname
```

#### destPort {#rule-destport}

```javascript
$request.destPort
```

#### protocol {#rule-protocol}

```javascript
$request.protocol
```

#### sourceIP {#rule-sourceip}

```javascript
$request.sourceIP
```

#### sourcePort {#rule-sourceport}

```javascript
$request.sourcePort
```

#### listenPort {#rule-listenport}

```javascript
$request.listenPort
```

#### processPath {#rule-processpath}

```javascript
$request.processPath
```

#### userAgent {#rule-useragent}

```javascript
$request.userAgent
```

#### url {#rule-url}

```javascript
$request.url
```

#### dnsResult {#rule-dnsresult}

```javascript
$request.dnsResult
```

#### v4Addresses {#rule-v4addresses}

```javascript
$request.dnsResult.v4Addresses
```

#### v6Addresses {#rule-v6addresses}

```javascript
$request.dnsResult.v6Addresses
```
