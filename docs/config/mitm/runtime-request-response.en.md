---
description: "Concord MITM runtime API: the $request and $response objects."
---

# Request and response objects {#request-response}

### $request {#request-object}

The `$request` of an HTTP script.

#### url {#request-url}

```javascript
$request.url
```

The complete URL

#### method {#request-method}

```javascript
$request.method
```

The request method

#### headers {#request-headers}

```javascript
$request.headers
```

Request headers, in the `full-header-mode` form

#### id {#request-id}

```javascript
$request.id
```

The identifier of this request

#### scheme {#request-scheme}

```javascript
$request.scheme
```

The scheme.

#### path {#request-path}

```javascript
$request.path
```

The path with query string.

#### body {#request-body}

```javascript
$request.body
```

The request body, appearing only for `http-request` with `requires-body=true` and a non-empty body

### $response {#response-object}

The `$response` of an `http-response` script.

#### status {#response-status}

```javascript
$response.status
```

The status code.

#### statusCode {#response-statuscode}

```javascript
$response.statusCode
```

The status code, the same as `status`.

#### headers {#response-headers}

```javascript
$response.headers
```

Response headers, in the `full-header-mode` form

#### body {#response-body}

```javascript
$response.body
```

The response body, appearing only with `requires-body=true` and a non-empty body

#### trailers {#response-trailers}

```javascript
$response.trailers
```

Response trailers, appearing only when the complete body was read and they exist

### $request {#rule-request}

A `rule` script's `$request` is connection information. Unavailable items are `null`.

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
