---
description: "Concord MITM runtime API: $done result forms."
---

# $done {#done}

`$done(value)` ends the run and gives the result, in a form depending on the type. The first call's result is taken.

a string, an `ArrayBuffer` or a view of one, an object, as a JSON body

Non-HTTP types answer with any JSON value.

All script types have these objects:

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

`$argument` appears only when the script declares `argument`/`argument-json` and its parsed value is not `null` (an empty `argument` string also appears). `$request` is for HTTP and `rule` scripts, `$response` for HTTP response scripts, `$cronexp` for scheduled scripts, `$event` for event scripts, `$domain` for DNS scripts, and `$trigger` only for manual runs.

### http-request {#done-http-request}

#### $done({}) {#done-request-empty}

```javascript
$done({})
```

No change; the request is sent as usual

#### $done({url, headers, body}) {#done-request-object}

```javascript
$done({url, headers, body})
```

Changes the URL, request headers, and request body; `path` may replace `url` to change only the path

#### $done("body") {#done-request-body}

```javascript
$done("body")
```

Changes only the request body

#### $done({response: {status, headers, body}}) {#done-request-response}

```javascript
$done({response: {status, headers, body}})
```

Answers with this response without sending the request; `status` and the rest may also stand directly at the top level

#### $done({abort: true}) {#done-request-abort}

```javascript
$done({abort: true})
```

Aborts the request

### http-response {#done-http-response}

#### $done({}) {#done-response-empty}

```javascript
$done({})
```

No change; the response reaches the client as usual

#### $done({status, headers, body, trailers}) {#done-response-object}

```javascript
$done({status, headers, body, trailers})
```

Changes the status code, response headers, response body, and trailers; `status` may also be a string such as `"HTTP/1.1 404 Not Found"`

#### $done("body") {#done-response-body}

```javascript
$done("body")
```

Changes only the response body

#### $done({abort: true}) {#done-response-abort}

```javascript
$done({abort: true})
```

Aborts the response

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

`{address}` gives one address.

#### addresses {#done-dns-addresses}

`{addresses: [...]}` gives several addresses.

#### ttl {#done-dns-ttl}

A `ttl` may be included, in seconds.

#### server {#done-dns-server}

`{server}` names a DNS server, as an IP or IP:port. The port defaults to 53.

#### servers {#done-dns-servers}

`{servers: [...]}` names several DNS servers, in the same form as `server`.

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
