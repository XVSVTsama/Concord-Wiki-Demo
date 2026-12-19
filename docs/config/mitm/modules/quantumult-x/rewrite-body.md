---
description: "Concord MITM Quantumult X 重写：request-body、response-body、jsonjq-request-body 与 jsonjq-response-body 类型。"
---

# `request-body` / `response-body` / `jsonjq-request-body` / `jsonjq-response-body`

## `request-body` {#request-body}

```text
^https://api\.example\.com/login url request-body "password":"[^"]*" request-body "password":""
```

### 空格 {#request-body-spaces}

### 省略时 {#request-body-omitted}

### `mitm.body-rewrite` 请求方向 {#request-body-target}

落入 `mitm.body-rewrite` 的请求方向，在请求体重写阶段执行；正则与替换可含空格，替换可为空。

### 阶段位置 {#request-body-stage}

位于 URL 重写与 Map Local 之后，位于请求脚本之前。

### 替换范围 {#request-body-scope}

正则对请求体做替换，全部命中都换，替换可引用捕获组。

### `^`、`$` 与 `.` {#request-body-anchors}

`^`、`$` 分别命中每行行首与行尾，`.` 不跨行。

### 压缩正文 {#request-body-compressed}

压缩正文以解码后的文本参与判定与改写，改写后的正文为 UTF-8 文本，不带 `Content-Encoding`。

### 执行顺序 {#request-body-order}

## `response-body` {#response-body}

```text
^https://api\.example\.com/ url response-body "ad":true response-body "ad":false
```

### 空格 {#response-body-spaces}

### 省略时 {#response-body-omitted}

### `mitm.body-rewrite` 响应方向 {#response-body-target}

落入 `mitm.body-rewrite` 的响应方向，在响应体重写阶段执行。

### 阶段位置 {#response-body-stage}

位于响应头重写之后，位于响应脚本之前。

### 替换范围 {#response-body-scope}

正则对响应体做替换，其余同 `request-body`。

## `jsonjq-request-body` {#jsonjq-request-body}

```text
^https://api\.example\.com/track url jsonjq-request-body del(.device_id)
```

### jq 表达式 {#jsonjq-request-body-expr}

取值是一个 jq 表达式，取类型之后全部文字，可含空格，整体被一对单引号或双引号括起时，引号去掉。

### 省略时 {#jsonjq-request-body-omitted}

表达式必填，无默认表达式。

### `mitm.body-rewrite` 请求方向 jq 形式 {#jsonjq-request-body-target}

落入 `mitm.body-rewrite` 的请求方向 jq 形式，在请求体重写阶段执行。

### 正文 {#jsonjq-request-body-body}

请求体为单个 JSON 值，表达式给出的第一个值成为新正文。

### 无输出时 {#jsonjq-request-body-no-output}

表达式无输出时，正文保持原样。

### 执行顺序 {#jsonjq-request-body-order}

## `jsonjq-response-body` {#jsonjq-response-body}

```text
^https://api\.example\.com/ url jsonjq-response-body del(.ads)
```

### jq 表达式 {#jsonjq-response-body-expr}

### 省略时 {#jsonjq-response-body-omitted}

### `mitm.body-rewrite` 响应方向 jq 形式 {#jsonjq-response-body-target}

落入 `mitm.body-rewrite` 的响应方向 jq 形式，在响应体重写阶段执行。

### 正文 {#jsonjq-response-body-body}

响应体为单个 JSON 值，表达式给出的第一个值成为新正文；表达式、省略与无输出同 `jsonjq-request-body`。

### 无输出时 {#jsonjq-response-body-no-output}

### 执行顺序 {#jsonjq-response-body-order}
