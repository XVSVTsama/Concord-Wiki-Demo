---
description: "Concord MITM 重写行 url-rewrite：URL 替换、重定向与拒绝动作。"
---

# url-rewrite {#url-rewrite}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
^https://ads\.example\.com/ reject-img
^https://ads\.example\.com/ reject-dict
^https://tracker\.example\.com/ _ reject
^https://tracker\.example\.com/ reject _
^https://api\.example\.com/config url reject-dict
^https://api\.example\.com/ "(?i)^User-Agent: .*OldApp" url-and-header reject-200
```

只执行第一条命中的行。动作名只认小写。缺省动作 `header`，改写 URL 后继续发送。`_` 是替换 URL 的占位，效果同上。URL 与请求头文本两者都命中时执行。

## 替换范围 {#url-rewrite-replacement-scope}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ header
```

替换 URL 只替换命中的那一段，未命中的前后部分保留。替换可引用捕获组。

## `header` / `302` / `307` {#url-rewrite-with-replacement}

`header`、`302`、`307`。替换 URL 必填且不为 `_`。

## `reject` / `reject-200` / `reject-img` / `reject-tinygif` / `reject-dict` / `reject-array` {#url-rewrite-reject-actions}

以上动作不带替换 URL。

## header 之后 {#after-header-action}

`header` 改写后，Map Local 按新 URL 判定命中。`url-rewrite` 不再执行。

## 拒绝与重定向之后 {#after-reject-or-redirect}

拒绝与重定向直接应答。Map Local 与后续阶段不再执行。

## header {#header}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

改写请求 URL 后继续发送，不通知客户端

## 302 {#302}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 302
```

以 302 应答，`Location` 为替换 URL，空正文

## 307 {#307}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
```

以 307 应答，其余同 `302`

## reject {#reject}

```text
^https://tracker\.example\.com/ _ reject
```

以 404 空响应应答，不发往上游

## reject-200 {#reject-200}

```text
^https://api\.example\.com/ _ reject-200
```

以 200 空响应应答

## reject-img {#reject-img}

```text
^https://ads\.example\.com/banner reject-img
```

`reject-img`：以 200 应答 1×1 GIF，`Content-Type: image/gif`

## reject-tinygif {#reject-tinygif}

```text
^https://ads\.example\.com/banner reject-tinygif
```

`reject-tinygif`：以 200 应答 1×1 GIF，`Content-Type: image/gif`

## reject-dict {#reject-dict}

```text
^https://ads\.example\.com/ reject-dict
```

以 200 应答 `{}`，`Content-Type: application/json`

## reject-array {#reject-array}

```text
^https://ads\.example\.com/list reject-array
```

以 200 应答 `[]`，`Content-Type: application/json`
