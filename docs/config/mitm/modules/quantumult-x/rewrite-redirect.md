---
description: "Concord MITM Quantumult X 重写：302 与 307 类型。"
---

# `302` / `307`

## `302` {#302}

```text
^http://example\.com/(.*)$ url 302 https://example.com/$1
```

### 目标 {#302-target-value}

取值是一个目标，不含空格，目标必填，无默认目标。

### `mitm.url-rewrite` {#302-target}

落入 `mitm.url-rewrite`。

### 应答 {#302-response}

命中时以 302 应答，空正文。

### `Location` {#302-location}

`Location` 为目标替换 URL 正则命中段之后的结果，未命中的前后部分保留。

### 捕获组 {#302-capture}

目标可引用捕获组，如上例的 `$1`。

### 后续阶段 {#302-later}

请求不发往上游，Map Local 与后续阶段不再执行。

## `307` {#307}

```text
^http://example\.com/(.*)$ url 307 https://example.com/$1
```

### 目标 {#307-target-value}

### `mitm.url-rewrite` {#307-target}

### 应答 {#307-response}

命中时以 307 应答，其余同 `302`。
