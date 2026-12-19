---
description: "Concord MITM Quantumult X 重写：reject、reject-200、reject-img、reject-dict 与 reject-array 类型。"
---

# `reject` / `reject-200` / `reject-img` / `reject-dict` / `reject-array`

## `reject` {#reject}

```text
^https://ads\.example\.com/ url reject
```

### 参数 {#reject-params}

无参数，类型段必填；`reject-200`、`reject-img`、`reject-dict`、`reject-array` 同。

### `mitm.url-rewrite` {#reject-target}

落入 `mitm.url-rewrite`。

### 应答 {#reject-response}

命中时以 404 空响应直接应答，不发往上游。

### 后续阶段 {#reject-later}

Map Local 与后续阶段不再执行。

### 第一条命中 {#reject-first}

## `reject-200` {#reject-200}

```text
^https://ads\.example\.com/ url reject-200
```

### 参数 {#reject-200-params}

### `mitm.url-rewrite` {#reject-200-target}

### 应答 {#reject-200-response}

命中时以 200 空响应直接应答，不发往上游，其余同 `reject`。

## `reject-img` {#reject-img}

```text
^https://ads\.example\.com/banner url reject-img
```

### 参数 {#reject-img-params}

### `mitm.url-rewrite` {#reject-img-target}

### 应答 {#reject-img-response}

命中时以 200 应答 1×1 GIF，`Content-Type: image/gif`，不发往上游，其余同 `reject`。

## `reject-dict` {#reject-dict}

```text
^https://ads\.example\.com/ url reject-dict
```

### 参数 {#reject-dict-params}

### `mitm.url-rewrite` {#reject-dict-target}

### 应答 {#reject-dict-response}

命中时以 200 应答 `{}`，`Content-Type: application/json`，不发往上游，其余同 `reject`。

## `reject-array` {#reject-array}

```text
^https://ads\.example\.com/list url reject-array
```

### 参数 {#reject-array-params}

### `mitm.url-rewrite` {#reject-array-target}

### 应答 {#reject-array-response}

命中时以 200 应答 `[]`，`Content-Type: application/json`，不发往上游，其余同 `reject`。
