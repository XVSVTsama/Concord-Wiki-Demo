---
description: "Concord MITM 脚本参数：pattern、request-head 与 response-head。"
---

# pattern / request-head / response-head

## pattern {#pattern}

```text
clean = type=http-response,pattern=^https://api\.example\.com/v1/,script-path=clean.js
```

HTTP 类脚本的 URL 正则，必填。

### 搜索匹配 {#pattern-search}

对完整 URL 做搜索匹配。`^` 与 `$` 是正则自身的锚点。

### 大小写 {#pattern-case}

区分大小写。`(?i)` 表示不区分大小写。

### 旧式行 {#pattern-legacy}

模块中的旧式行例外，见[旧式行](script-legacy.md#legacy)。

## request-head {#request-head}

```text
clean = type=http-request,pattern=^https://api\.example\.com/,request-head="^POST ",script-path=clean.js
```

请求头的条件正则，可选。

### 命中条件 {#request-head-match}

`pattern` 与它都命中时该行运行。它匹配请求头文本。

### 不命中 {#request-head-no-match}

它不命中时，下一条脚本继续匹配。

### 两个 HTTP 类 {#request-head-http-types}

两个 HTTP 类都可写。`http-response` 中匹配的是原请求的请求头。

### 请求头文本 {#request-head-text}

```text
POST /api/list HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

`request-head`：行尾为 CRLF，最后一个空行。

## response-head {#response-head}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,response-head=" 200\r\n",script-path=clean.js
```

响应头的条件正则，可选，用于 `http-response`。

### 命中条件 {#response-head-match}

`pattern` 与它都命中时，该行运行。

### 响应头文本 {#response-head-text}

```text
HTTP/1.1 200 OK
Content-Type: application/json

```

`response-head`：行尾为 CRLF，最后一个空行。
