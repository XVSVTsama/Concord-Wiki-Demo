---
description: "Concord MITM Quantumult X rewrite: the request-body, response-body, jsonjq-request-body, and jsonjq-response-body types."
---

# `request-body` / `response-body` / `jsonjq-request-body` / `jsonjq-response-body`

## `request-body` {#request-body}

```text
^https://api\.example\.com/login url request-body "password":"[^"]*" request-body "password":""
```

### Spaces {#request-body-spaces}

### When omitted {#request-body-omitted}

### Request direction of `mitm.body-rewrite` {#request-body-target}

It lands in the request direction of `mitm.body-rewrite`; it runs at the request-body rewrite stage; the regex and replacement may contain spaces, and the replacement may be empty.

### Stage position {#request-body-stage}

It sits after URL rewrite and Map Local; it sits before request scripts.

### Replacement scope {#request-body-scope}

The regex replaces over the request body; every match is replaced, and the replacement may reference capture groups.

### `^`, `$`, and `.` {#request-body-anchors}

`^` and `$` match at line starts and ends; `.` does not cross lines.

### Compressed body {#request-body-compressed}

A compressed body takes part decoded; the rewritten body is UTF-8 text without `Content-Encoding`.

### Run order {#request-body-order}

## `response-body` {#response-body}

```text
^https://api\.example\.com/ url response-body "ad":true response-body "ad":false
```

### Spaces {#response-body-spaces}

### When omitted {#response-body-omitted}

### Response direction of `mitm.body-rewrite` {#response-body-target}

It lands in the response direction of `mitm.body-rewrite`; it runs at the response-body rewrite stage.

### Stage position {#response-body-stage}

It sits after response-header rewrite; it sits before response scripts.

### Replacement scope {#response-body-scope}

The regex replaces over the response body; otherwise as `request-body`.

## `jsonjq-request-body` {#jsonjq-request-body}

```text
^https://api\.example\.com/track url jsonjq-request-body del(.device_id)
```

### jq expression {#jsonjq-request-body-expr}

The value is one jq expression, all the text after the type, which may contain spaces; when the whole expression is wrapped in a pair of single or double quotes, the quotes come off.

### When omitted {#jsonjq-request-body-omitted}

The expression is required; there is no default expression.

### Request-direction jq form of `mitm.body-rewrite` {#jsonjq-request-body-target}

It lands in the request-direction jq form of `mitm.body-rewrite`; it runs at the request-body rewrite stage.

### Body {#jsonjq-request-body-body}

The request body is a single JSON value; the first value the expression produces becomes the new body.

### With no output {#jsonjq-request-body-no-output}

With no output, the body stays as it was.

### Run order {#jsonjq-request-body-order}

## `jsonjq-response-body` {#jsonjq-response-body}

```text
^https://api\.example\.com/ url jsonjq-response-body del(.ads)
```

### jq expression {#jsonjq-response-body-expr}

### When omitted {#jsonjq-response-body-omitted}

### Response-direction jq form of `mitm.body-rewrite` {#jsonjq-response-body-target}

It lands in the response-direction jq form of `mitm.body-rewrite`; it runs at the response-body rewrite stage.

### Body {#jsonjq-response-body-body}

The response body is a single JSON value; the first value the expression produces becomes the new body; the expression, omission, and no-output cases work as in `jsonjq-request-body`.

### With no output {#jsonjq-response-body-no-output}

### Run order {#jsonjq-response-body-order}
