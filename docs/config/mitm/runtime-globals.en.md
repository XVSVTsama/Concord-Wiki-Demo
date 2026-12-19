---
description: "Concord MITM runtime API: $script, $environment, $argument, console, $persistentStore, $notification.post, $httpClient, and utility objects."
---

# $script / $environment / $argument / console / $persistentStore / $notification.post / $httpClient / $utils.ungzip / URL / TextEncoder / btoa / atob

## $script {#runtime-script}

```javascript
$script.name
```

`{name, type, startTime, sessionID, binaryBodyMode}`; `startTime` is the start moment in Unix seconds

## $environment {#environment}

```javascript
$environment.system
```

`{system, 'surge-version', 'surge-build', language, 'device-model'}`

## $argument {#runtime-argument}

```javascript
$argument
```

The line's `argument` or `argument-json` value; absent with `argument-json=null`

## console {#console}

```javascript
console.log($script.name)
```

`log/info/debug/warn/error`; manual runs keep at most 200 lines

## setTimeout {#settimeout}

```javascript
setTimeout(() => {}, 1000)
```

Timer callbacks

## clearTimeout {#cleartimeout}

```javascript
clearTimeout(timer)
```

## $persistentStore {#persistentstore}

Persistent key-values.

### $persistentStore.read(key) {#persistentstore-read}

```javascript
$persistentStore.read("key")
```

Reads a string. Returns `null` when absent.

### $persistentStore.write(value, key) {#persistentstore-write}

```javascript
$persistentStore.write("value", "key")
```

Writes a string. A `null` `value` deletes.

### No key given {#persistentstore-no-key}

Without a `key`, the script name is used as the key.

### Limits {#persistentstore-limits}

Total limit 8 MiB. Single-value limit 4 MiB.

## $notification.post {#notification-post}

```javascript
$notification.post("title", "subtitle", "body")
```

Posts a notification.

### options as a URL string {#notification-options-url}

`options` may be a URL string.

### options as an object {#notification-options-object}

`options` may be an object with these keys: `url`, `open-url`, `openUrl`

## $httpClient {#apis}

```javascript
$httpClient.get("https://api.example.com/", (error, response, body) => {})
```

The script makes its own HTTP requests.

### Methods {#httpclient-methods}

`$httpClient.get`, `$httpClient.post`, `$httpClient.put`, `$httpClient.delete`, `$httpClient.head`, `$httpClient.options`, `$httpClient.patch`. All methods above have the form `(options, callback)`.

### options as a URL string {#httpclient-options-url}

`options` is a URL string.

### options as an object {#httpclient-options-object}

`options` is an object with these keys: `url`, `headers`, `body`, `timeout`, `'auto-redirect'`, `'binary-mode'`, `insecure`

### body as an object {#httpclient-body-object}

An object `body` is sent as JSON.

### callback {#httpclient-callback}

The callback is `callback(error, response, body)`. `response` holds `status`, `statusCode`, and `headers`.

### binary-mode {#httpclient-binary-mode}

With `'binary-mode'` true, `body` is a `Uint8Array`. Otherwise it is a string.

### Redirects {#httpclient-redirects}

At most 20 redirects are followed.

### timeout {#httpclient-timeout}

`timeout` defaults to 5 seconds. Below 300 it is in seconds; at 300 and above, in milliseconds.

## $utils.ungzip {#utils-ungzip}

```javascript
$utils.ungzip(data)
```

Decompresses gzip bytes

## URL {#url-object}

```javascript
new URL("https://api.example.com/")
```

URL parsing and query parameters

## URLSearchParams {#urlsearchparams}

```javascript
new URLSearchParams("a=1")
```

## TextEncoder {#textencoder}

```javascript
new TextEncoder()
```

UTF-8 encoding and decoding

## TextDecoder {#textdecoder}

```javascript
new TextDecoder()
```

## btoa {#btoa}

```javascript
btoa("text")
```

Base64 encoding and decoding

## atob {#atob}

```javascript
atob("dGV4dA==")
```
