---
description: "Concord MITM Quantumult X 重写：url 与 url-and-header 类型。"
---

# `url` / `url-and-header`

## `url` {#url}

```text
^https://ads\.example\.com/ url reject-dict
```

### 位置 {#url-position}

### 省略时 {#url-omitted}

### 命中判定 {#url-matching}

本行只按 URL 正则判定命中。

### 类型的作用 {#url-type}

`url` 之后的类型决定本行落入哪个列表与在哪个阶段执行，见各类型节。

## `url-and-header` {#url-and-header}

```text
^https://api\.example\.com/ (?i)^User-Agent: MyApp url-and-header reject-200
```

### 位置 {#url-and-header-position}

### 请求头正则 {#url-and-header-regex}

请求头正则可含空格，取 URL 正则之后、`url-and-header` 之前的全部文字。

### 省略时 {#url-and-header-omitted}

### 命中判定 {#url-and-header-matching}

URL 与请求头文本两者都命中时，本行才执行。

### 请求头文本 {#url-and-header-text}

```text
GET /path HTTP/1.1
Host: api.example.com
User-Agent: MyApp

```

请求头文本第一行是请求行，其后每行一个 `名: 值`，行尾 CRLF，末尾一个空行。

### 请求行 {#url-and-header-request-line}

请求行只含方法、路径与版本，主机在紧随其后的 `Host:` 行。

### 适用类型 {#url-and-header-types}

本条件对全部类型都可带，包括响应类与脚本类，判定依据始终是请求头。

### 阶段内判定 {#url-and-header-stage}

同一阶段内，各行的头部条件按该阶段开始时的头部判定。
