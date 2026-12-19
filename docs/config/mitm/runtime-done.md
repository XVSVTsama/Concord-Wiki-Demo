---
description: "Concord MITM 运行时 API：$done 结果形式。"
---

# $done {#done}

`$done(value)` 结束运行并给出结果，形式随类型。结果取第一次调用。

字符串、`ArrayBuffer` 或其视图、对象，作为 JSON 正文

非 HTTP 类以任意 JSON 值回答。

所有类型脚本中都有以下对象：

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

`$argument` 仅在脚本声明了 `argument`/`argument-json` 且解析值不为 `null` 时出现（`argument` 为空串也会出现）。`$request` 用于 HTTP 与 `rule` 脚本，`$response` 用于 HTTP 响应脚本，`$cronexp` 用于定时脚本，`$event` 用于事件脚本，`$domain` 用于 DNS 脚本，`$trigger` 仅用于手动运行。

### http-request {#done-http-request}

#### $done({}) {#done-request-empty}

```javascript
$done({})
```

不改动，请求照常发出

#### $done({url, headers, body}) {#done-request-object}

```javascript
$done({url, headers, body})
```

改 URL、请求头、请求体；`path` 可代替 `url` 只改路径

#### $done("body") {#done-request-body}

```javascript
$done("body")
```

只改请求体

#### $done({response: {status, headers, body}}) {#done-request-response}

```javascript
$done({response: {status, headers, body}})
```

不发请求，直接以此响应回答；也可把 `status` 等直接写在顶层

#### $done({abort: true}) {#done-request-abort}

```javascript
$done({abort: true})
```

中止请求

### http-response {#done-http-response}

#### $done({}) {#done-response-empty}

```javascript
$done({})
```

不改动，响应照常交给客户端

#### $done({status, headers, body, trailers}) {#done-response-object}

```javascript
$done({status, headers, body, trailers})
```

改状态码、响应头、响应体、尾部；`status` 也可写 `"HTTP/1.1 404 Not Found"` 一类字符串

#### $done("body") {#done-response-body}

```javascript
$done("body")
```

只改响应体

#### $done({abort: true}) {#done-response-abort}

```javascript
$done({abort: true})
```

中止响应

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

`{address}` 给出一个地址。

#### addresses {#done-dns-addresses}

`{addresses: [...]}` 给出多个地址。

#### ttl {#done-dns-ttl}

可带 `ttl`，单位为秒。

#### server {#done-dns-server}

`{server}` 指定 DNS 服务器，形式为 IP 或 IP:端口。端口缺省 53。

#### servers {#done-dns-servers}

`{servers: [...]}` 指定多个 DNS 服务器，形式同 `server`。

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
