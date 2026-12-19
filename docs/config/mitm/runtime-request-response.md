---
description: "Concord MITM 运行时 API：$request 与 $response 对象。"
---

# $request 与 $response {#request-response}

### $request {#request-object}

HTTP 类脚本的 `$request`。

#### url {#request-url}

```javascript
$request.url
```

完整 URL

#### method {#request-method}

```javascript
$request.method
```

请求方法

#### headers {#request-headers}

```javascript
$request.headers
```

请求头，形式见 `full-header-mode`

#### id {#request-id}

```javascript
$request.id
```

本次请求的标识

#### scheme {#request-scheme}

```javascript
$request.scheme
```

协议。

#### path {#request-path}

```javascript
$request.path
```

路径加查询串。

#### body {#request-body}

```javascript
$request.body
```

请求体，仅 `http-request` 且 `requires-body=true` 且正文非空时出现

### $response {#response-object}

`http-response` 脚本的 `$response`。

#### status {#response-status}

```javascript
$response.status
```

状态码。

#### statusCode {#response-statuscode}

```javascript
$response.statusCode
```

状态码，与 `status` 相同。

#### headers {#response-headers}

```javascript
$response.headers
```

响应头，形式见 `full-header-mode`

#### body {#response-body}

```javascript
$response.body
```

响应体，仅 `requires-body=true` 且正文非空时出现

#### trailers {#response-trailers}

```javascript
$response.trailers
```

响应尾部，仅读过完整正文且存在时出现

### $request {#rule-request}

`rule` 类的 `$request` 是连接信息对象。拿不到的项为 `null`。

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
