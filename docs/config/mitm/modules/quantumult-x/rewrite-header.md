---
description: "Concord MITM Quantumult X 重写：request-header 与 response-header 类型。"
---

# `request-header` / `response-header`

## `request-header` {#request-header}

```text
^https://api\.example\.com/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: MyApp$2
```

### 空格 {#request-header-spaces}

正则与替换都可含空格，正则以第一个 `request-header ` 分隔点之前为准。

### 省略时 {#request-header-omitted}

正则必填，替换可为空，此时命中的文字被删去。

### `mitm.header-rewrite` 请求方向 {#request-header-target}

落入 `mitm.header-rewrite` 的请求方向，在请求头重写阶段执行，早于 URL 重写。

### 替换范围 {#request-header-scope}

正则对整个请求头文本做替换，请求行与全部头部都在内，全部命中都换，替换可引用捕获组。

### 可改内容 {#request-header-changes}

由此可改方法、路径与头部，目标主机仍为原主机。

### 执行顺序 {#request-header-order}

## `response-header` {#response-header}

```text
^https://api\.example\.com/ url response-header X-Ad: .+\r\n response-header X-Ad: none\r\n
```

### 空格 {#response-header-spaces}

### 省略时 {#response-header-omitted}

### `mitm.header-rewrite` 响应方向 {#response-header-target}

落入 `mitm.header-rewrite` 的响应方向，在响应头重写阶段执行，早于响应体重写；正则与替换可含空格，替换可为空。

### 替换范围 {#response-header-scope}

正则对整个响应头文本做替换，状态行与全部头部都在内，全部命中都换，替换可引用捕获组。

### 可改内容 {#response-header-changes}

由此可改状态码与头部。

### 执行顺序 {#response-header-order}
