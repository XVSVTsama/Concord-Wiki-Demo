---
description: "Concord MITM script parameters: pattern, request-head, and response-head."
---

# pattern / request-head / response-head

## pattern {#pattern}

```text
clean = type=http-response,pattern=^https://api\.example\.com/v1/,script-path=clean.js
```

The URL pattern of HTTP scripts, required.

### Search matching {#pattern-search}

It search-matches the complete URL. `^` and `$` are the pattern's own anchors.

### Case {#pattern-case}

Matching is case-sensitive. `(?i)` makes it case-insensitive.

### Legacy lines {#pattern-legacy}

Legacy lines in modules are the exception; see [Legacy lines](script-legacy.md#legacy).

## request-head {#request-head}

```text
clean = type=http-request,pattern=^https://api\.example\.com/,request-head="^POST ",script-path=clean.js
```

A condition pattern for the request head, optional.

### Match condition {#request-head-match}

For `request-head`, the line runs when both `pattern` and it match. It matches the request head text.

### No match {#request-head-no-match}

When it does not match, the next script continues matching.

### Both HTTP types {#request-head-http-types}

Both HTTP types may write it. In `http-response` it matches the original request's head.

### Request head text {#request-head-text}

```text
POST /api/list HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

For `request-head`, CRLF line endings, and a final blank line.

## response-head {#response-head}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,response-head=" 200\r\n",script-path=clean.js
```

A condition pattern for the response head, optional, used by `http-response`.

### Match condition {#response-head-match}

For `response-head`, the line runs when both `pattern` and it match.

### Response head text {#response-head-text}

```text
HTTP/1.1 200 OK
Content-Type: application/json

```

For `response-head`, CRLF line endings, and a final blank line.
