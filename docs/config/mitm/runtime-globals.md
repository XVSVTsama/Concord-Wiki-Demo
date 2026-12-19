---
description: "Concord MITM 运行时 API：$script、$environment、$argument、console、$persistentStore、$notification.post、$httpClient 与工具对象。"
---

# $script / $environment / $argument / console / $persistentStore / $notification.post / $httpClient / $utils.ungzip / URL / TextEncoder / btoa / atob

## $script {#runtime-script}

```javascript
$script.name
```

`{name, type, startTime, sessionID, binaryBodyMode}`；`startTime` 为开始时刻的 Unix 秒

## $environment {#environment}

```javascript
$environment.system
```

`{system, 'surge-version', 'surge-build', language, 'device-model'}`

## $argument {#runtime-argument}

```javascript
$argument
```

该行 `argument` 或 `argument-json` 的值；`argument-json=null` 时不出现

## console {#console}

```javascript
console.log($script.name)
```

`log/info/debug/warn/error`；手动运行时保留至多 200 行

## setTimeout {#settimeout}

```javascript
setTimeout(() => {}, 1000)
```

定时回调

## clearTimeout {#cleartimeout}

```javascript
clearTimeout(timer)
```

## $persistentStore {#persistentstore}

持久键值。

### $persistentStore.read(key) {#persistentstore-read}

```javascript
$persistentStore.read("key")
```

读字符串。没有时返回 `null`。

### $persistentStore.write(value, key) {#persistentstore-write}

```javascript
$persistentStore.write("value", "key")
```

写字符串。`value` 为 `null` 时删除。

### 不给 key {#persistentstore-no-key}

不给 `key` 时以脚本名作键。

### 上限 {#persistentstore-limits}

总量上限 8 MiB。单值上限 4 MiB。

## $notification.post {#notification-post}

```javascript
$notification.post("title", "subtitle", "body")
```

发通知。

### options 为 URL 字符串 {#notification-options-url}

`options` 可给 URL 字符串。

### options 为对象 {#notification-options-object}

`options` 可给含以下键的对象：`url`、`open-url`、`openUrl`

## $httpClient {#apis}

```javascript
$httpClient.get("https://api.example.com/", (error, response, body) => {})
```

脚本自己发 HTTP 请求。

### 方法 {#httpclient-methods}

`$httpClient.get`、`$httpClient.post`、`$httpClient.put`、`$httpClient.delete`、`$httpClient.head`、`$httpClient.options`、`$httpClient.patch`。以上方法形式均为 `(options, callback)`。

### options 为 URL 字符串 {#httpclient-options-url}

`options` 是 URL 字符串。

### options 为对象 {#httpclient-options-object}

`options` 是含以下键的对象：`url`、`headers`、`body`、`timeout`、`'auto-redirect'`、`'binary-mode'`、`insecure`

### body 为对象 {#httpclient-body-object}

`body` 给对象时以 JSON 形式发送。

### callback {#httpclient-callback}

回调为 `callback(error, response, body)`。`response` 含 `status`、`statusCode` 与 `headers`。

### binary-mode {#httpclient-binary-mode}

`'binary-mode'` 为真时 `body` 是 `Uint8Array`。否则是字符串。

### 重定向 {#httpclient-redirects}

至多跟随 20 次重定向。

### timeout {#httpclient-timeout}

`timeout` 缺省 5 秒。小于 300 按秒计，300 及以上按毫秒计。

## $utils.ungzip {#utils-ungzip}

```javascript
$utils.ungzip(data)
```

解 gzip 字节

## URL {#url-object}

```javascript
new URL("https://api.example.com/")
```

网址解析与查询参数

## URLSearchParams {#urlsearchparams}

```javascript
new URLSearchParams("a=1")
```

## TextEncoder {#textencoder}

```javascript
new TextEncoder()
```

UTF-8 编解码

## TextDecoder {#textdecoder}

```javascript
new TextDecoder()
```

## btoa {#btoa}

```javascript
btoa("text")
```

Base64 编解码

## atob {#atob}

```javascript
atob("dGV4dA==")
```
