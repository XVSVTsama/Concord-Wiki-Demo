---
description: "Concord MITM Quantumult X rewrite: the script-request-header, script-request-body, script-response-header, script-response-body, script-echo-response, and script-analyze-echo-response types."
---

# `script-request-header` / `script-request-body` / `script-response-header` / `script-response-body` / `script-echo-response` / `script-analyze-echo-response`

## Script path {#rewrite-script-path}

The first parameter field of a script type is the script path, required: a remote URL, or a relative path (a module attachment).

## Script name {#rewrite-script-name}

The script name is the file-name part of the path; anything after `?` or `#` in the path does not count into the name.

## `mitm.script` {#rewrite-script-target}

Scripts land in `mitm.script`.

## Within one stage {#rewrite-script-stage}

Within one stage, the first line whose pattern and header condition both match runs; the rest do not.

## `body` and `bodyBytes` {#rewrite-script-body}

In the script, `body` is a string, bytes when not UTF-8; `bodyBytes` stands beside it.

## Run timeout {#rewrite-script-timeout}

The run timeout defaults to 5 seconds.

## `script-request-header` {#script-request-header}

```text
^https://api\.example\.com/ url script-request-header https://cdn.test/req.js
```

### Script path {#script-request-header-path}

### When it runs {#script-request-header-when}

It runs before the request is sent, when the request headers arrive; `$request.body` does not appear.

### `$done` result {#script-request-header-done}

The `$done` result can change the URL and request headers; it can also answer directly with a response, or abort the request.

## `script-request-body` {#script-request-body}

```text
^https://api\.example\.com/ url script-request-body https://cdn.test/req.js
```

### Script path {#script-request-body-path}

### When it runs {#script-request-body-when}

It runs before the request is sent; the full request body is in `$request.body`; the property does not appear when the body is empty.

### `$done` result {#script-request-body-done}

The `$done` result can change the URL, request headers, and request body; it can also answer directly with a response, or abort the request.

## `script-response-header` {#script-response-header}

```text
^https://api\.example\.com/ url script-response-header https://cdn.test/resp.js
```

### Script path {#script-response-header-path}

### When it runs {#script-response-header-when}

It runs after the response returns, when the response headers arrive; `$response.body` does not appear.

### `$request` and `$response` {#script-response-header-vars}

The script has both `$request` and `$response`; `$request` is the original request, without body.

### `$done` result {#script-response-header-done}

The `$done` result can change the status code and response headers; it can also abort the response.

## `script-response-body` {#script-response-body}

```text
^https://api\.example\.com/ url script-response-body https://cdn.test/clean.js
```

### Script path {#script-response-body-path}

### When it runs {#script-response-body-when}

It runs after the response returns and before it reaches the client; the full response body is in `$response.body`; the property does not appear when the body is empty; `$request` works as in `script-response-header`.

### `$request` and `$response` {#script-response-body-vars}

### `$done` result {#script-response-body-done}

The `$done` result can change the status code, response headers, and response body; it can also abort the response.

## `script-echo-response` {#script-echo-response}

```text
^https://api\.example\.com/ping url script-echo-response https://cdn.test/echo.js
```

### Script path {#script-echo-response-path}

### When it runs {#script-echo-response-when}

It runs in the request phase, when the request headers arrive, and the script produces the response; the request does not go upstream.

### `$request.body` {#script-echo-response-body}

`$request.body` does not appear.

## `script-analyze-echo-response` {#script-analyze-echo-response}

```text
^https://api\.example\.com/echo url script-analyze-echo-response https://cdn.test/echo.js
```

### Script path {#script-analyze-echo-response-path}

### When it runs {#script-analyze-echo-response-when}

It runs in the request phase and the script produces the response; the request does not go upstream.

### Difference from `script-echo-response` {#script-analyze-echo-response-diff}

It differs in waiting for the full request body; the body is in `$request.body`; the property does not appear when the body is empty.
