---
description: "Concord MITM Quantumult X 重写：echo-response 类型。"
---

# `echo-response` {#echo-response}

```text
^https://api\.example\.com/ping url echo-response text/plain\r\nX-From: snippet echo-response ping.txt
```

### 应答头第一段 {#echo-response-first}

应答头第一段是 Content-Type。

### 其余应答头段 {#echo-response-rest}

其后每段以字面的 `\r\n` 分隔，写 `<名>: <值>`，同名头部可写多段，应答中全部保留。

### 文件 {#echo-response-file}

文件是相对路径（模块附件）或 URL。

### 省略时 {#echo-response-omitted}

Content-Type 段与文件必填，其余应答头可省略。

### `mitm.map-local` {#echo-response-target}

落入 `mitm.map-local`。

### 应答 {#echo-response-response}

命中时以该文件为正文直接应答，状态码 200，请求不发往上游。

### `Content-Type` {#echo-response-content-type}

### 第一条命中 {#echo-response-first-match}
