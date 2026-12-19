---
description: "Concord MITM 重写行：url-rewrite、header-rewrite、body-rewrite、map-local、request-body-mock、$1 与 request-head/response-head。"
---

# 重写行 {#rewrite}

```text
^https://ads\.example\.com/ reject-dict
```

HTTPS 主机位于 [`hostname`](hostname.md#hostname)，设备信任 CA。明文 HTTP 不解密。

## 五个列表 {#five-lists}

`url-rewrite`、`header-rewrite`、`body-rewrite`、`map-local`、`request-body-mock`

## 空行与注释行 {#blank-and-comment-lines}

```text
# comment

```

### 执行顺序 {#execution-order}

**请求头重写 → URL 重写与 Map Local → 请求体 mock → 请求体重写 → 请求脚本**；**响应头重写 → 响应体重写 → 响应脚本**

### 第一条命中 {#first-match}

`url-rewrite`、`map-local`、`request-body-mock`。以上三类只执行第一条命中的行。

### 全部执行 {#all-matches}

`header-rewrite`、`body-rewrite`。以上两类按列表顺序全部执行。后面的行看到前面改过的内容。

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
http-response ^https://api\.example\.com/ "a b" "c d"
http-request ^https://api\.example\.com/\d+ header-add X-Id "a\"b"
^https://api\.example\.com/config data-type=json data="{"k":1}"
^(?i)https://ads\.example\.com/ reject-dict
```

URL 正则命中完整 URL 中的任一段时，该行即命中；`^` 将命中位置限定在开头。正则默认区分大小写。`(?i)` 表示不区分大小写。

## $1 {#ref-1}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

第 1 个捕获组；组未参与匹配时为空。

## $2 {#ref-2}

```text
^https://old\.example\.com/([^/]+)/(.*)$ https://new.example.com/$2 header
```

第 2 个捕获组；组未参与匹配时为空。

## ${host} {#ref-name}

```text
^https://(?<host>[^.]+)\.example\.com/ https://example.com/${host} header
```

命名捕获组 `(?<host>…)` 的内容

## $& {#ref-amp}

```text
^https://api\.example\.com/.*$ https://new.example.com/$& header
```

`$&`：整个命中文本。

## $0 {#ref-0}

```text
^https://api\.example\.com/.*$ https://new.example.com/$0 header
```

`$0`：整个命中文本。

## $` {#ref-backtick}

```text
^https://api\.example\.com/.*$ https://new.example.com/$` header
```

命中之前的文本

## $' {#ref-quote}

```text
^https://api\.example\.com/.*$ https://new.example.com/$' header
```

命中之后的文本

## $_ {#ref-underscore}

```text
^https://api\.example\.com/.*$ https://new.example.com/$_ header
```

整个被替换的文本

## $$ {#ref-dollar}

```text
^https://api\.example\.com/ https://new.example.com/$$ header
```

字面 `$`

`header-rewrite`、`body-rewrite`、`map-local`、`request-body-mock`、HTTP 脚本`url-rewrite` 的对应形式为 `url-and-header`。

## request-head {#request-head}

```text
http-request ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." header-add X-Seen yes
```

请求类与响应类规则均可带；按请求头文本判定。

## response-head {#response-head}

```text
http-response ^https://api\.example\.com/ response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

响应类规则可带；按响应头文本判定。

## 两个条件同时出现 {#both-head-conditions}

```text
http-response ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

两个条件可同时出现，两者都命中时执行。每种条件至多出现一次，条件名不区分大小写。

## 头部文本 {#head-text}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

行尾 CRLF，末尾一个空行。

### 请求行 {#head-text-request-line}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
```

请求行只含方法、路径与版本，不含主机。主机在紧随其后的 `Host:` 行。

### 状态行 {#head-text-status-line}

```text
HTTP/1.1 404 Not Found
```

### 头部名形式 {#head-text-header-names}

```text
Content-Type: application/json
```

头部名呈首字母大写形式。

## 判定时刻 {#head-condition-timing}

同一阶段内，各行的头部条件均按该阶段开始时的头部判定。该阶段内先执行的重写不改变后续行头部条件所依据的头部。
