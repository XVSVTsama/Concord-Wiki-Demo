# 重写 {#rewrite}

```text
<URL 正则> url <类型> …
<URL 正则> <请求头正则> url-and-header <类型> …
```

### 类型大小写 {#type-case}

类型不分大小写。

### URL 正则 {#url-regex}

URL 正则不含空格，命中完整 URL 中的任一段即命中本行。

### 正则大小写 {#regex-case}

正则默认区分大小写，`(?i)` 表示不区分大小写。

### 落入位置 {#rewrite-targets}

各类型落入 `mitm.url-rewrite`、`mitm.header-rewrite`、`mitm.body-rewrite`、`mitm.map-local`、`mitm.script`。

**请求头重写 → URL 重写与 Map Local → 请求体重写 → 请求脚本**

**响应头重写 → 响应体重写 → 响应脚本**

处理顺序同配置自身的行。

### 只执行第一条 {#first-only}

`url-rewrite` 与 `map-local` 只执行第一条命中的行。

### 全部执行 {#all-run}

`header-rewrite` 与 `body-rewrite` 按列表顺序全部执行，后面的行看到前面改过的内容。

- [URL 条件](rewrite-url.md)
- [拒绝动作](rewrite-reject.md)
- [重定向](rewrite-redirect.md)
- [头部重写](rewrite-header.md)
- [正文重写](rewrite-body.md)
- [`echo-response`](rewrite-echo-response.md)
- [脚本类型](rewrite-script.md)
