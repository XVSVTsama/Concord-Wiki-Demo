---
description: "Concord MITM Quantumult X rewrite: the reject, reject-200, reject-img, reject-dict, and reject-array types."
---

# `reject` / `reject-200` / `reject-img` / `reject-dict` / `reject-array`

## `reject` {#reject}

```text
^https://ads\.example\.com/ url reject
```

### Parameters {#reject-params}

No parameters, and the type is required; the same holds for `reject-200`, `reject-img`, `reject-dict`, and `reject-array`.

### `mitm.url-rewrite` {#reject-target}

It lands in `mitm.url-rewrite`.

### Response {#reject-response}

On a match it answers directly with an empty 404 response; it does not go upstream.

### Later stages {#reject-later}

Map Local and the later stages do not run.

### First match {#reject-first}

## `reject-200` {#reject-200}

```text
^https://ads\.example\.com/ url reject-200
```

### Parameters {#reject-200-params}

### `mitm.url-rewrite` {#reject-200-target}

### Response {#reject-200-response}

On a match it answers directly with an empty 200 response and does not go upstream; otherwise as `reject`.

## `reject-img` {#reject-img}

```text
^https://ads\.example\.com/banner url reject-img
```

### Parameters {#reject-img-params}

### `mitm.url-rewrite` {#reject-img-target}

### Response {#reject-img-response}

On a match it answers 200 with a 1×1 GIF, `Content-Type: image/gif`; it does not go upstream; otherwise as `reject`.

## `reject-dict` {#reject-dict}

```text
^https://ads\.example\.com/ url reject-dict
```

### Parameters {#reject-dict-params}

### `mitm.url-rewrite` {#reject-dict-target}

### Response {#reject-dict-response}

On a match it answers 200 with `{}`, `Content-Type: application/json`; it does not go upstream; otherwise as `reject`.

## `reject-array` {#reject-array}

```text
^https://ads\.example\.com/list url reject-array
```

### Parameters {#reject-array-params}

### `mitm.url-rewrite` {#reject-array-target}

### Response {#reject-array-response}

On a match it answers 200 with `[]`, `Content-Type: application/json`; it does not go upstream; otherwise as `reject`.
