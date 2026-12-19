# 复写（旧版语法） {#rewrite-legacy}

```text
<URL 正则> [-|_] <动作> <值…>
```

旧式复写只处理 HTTP 或已经解密的 HTTPS，并在规则匹配前执行。URL 类型复写会继续发送修改后的请求；302、307 与 `reject` 系列会直接生成响应。

## "hello world" {#double-quotes}

```text
^https://api\.example\.com/config mock-response-body data="hello world"
```

## 'hello world' {#single-quotes}

```text
^https://api\.example\.com/config mock-response-body data='hello world'
```

## - {#separator}

```text
^https://api\.example\.com/ - reject
```

## _ {#separator-underscore}

```text
^https://api\.example\.com/ _ REJECT
```

动作名不区分大小写。

命中即应答，不再向上游发送。

## reject {#reject}

```text
^https://ads\.example\.com/ reject
```

拒绝请求，也不产生 HTTP 应答正文。

## reject-drop {#reject-drop}

```text
^https://ads\.example\.com/ reject-drop
```

应答同 `reject`。

## reject-no-drop {#reject-no-drop}

```text
^https://ads\.example\.com/ reject-no-drop
```

应答同 `reject`。

## reject-200 {#reject-200}

```text
^https://ads\.example\.com/ reject-200
```

以 200 与空正文应答。

## reject-img {#reject-img}

```text
^https://ads\.example\.com/.*\.png reject-img
```

以 1×1 GIF 应答。

## reject-tinygif {#reject-tinygif}

```text
^https://ads\.example\.com/.*\.png reject-tinygif
```

应答同 `reject-img`。

## reject-dict {#reject-dict}

```text
^https://api\.example\.com/ads reject-dict
```

以 `{}` 应答。

## reject-array {#reject-array}

```text
^https://api\.example\.com/list reject-array
```

以 `[]` 应答。

## reject-video {#reject-video}

```text
^https://ads\.example\.com/.*\.mp4 reject-video
```

以 200 应答，正文为空，内容类型是 `video/mp4`。

目标串中的 `$1` 等是 URL 正则的捕获组。

## ^https://old\.example\.com/(.*) https://new.example.com/$1 302 {#action-after-target}

```text
^https://old\.example\.com/(.*) https://new.example.com/$1 302
```

动作可写在目标之后。

## ^https://old\.example\.com/(.*) https://new.example.com/$1 {#target-only}

```text
^https://old\.example\.com/(.*) https://new.example.com/$1
```

只写目标，效果同 `header`。

## 302 {#status-302}

```text
^https://old\.example\.com/(.*) 302 https://new.example.com/$1
^https://old\.example\.com/(.*) https://new.example.com/$1 302
```

命中时以 302 应答，`Location` 是目标串，请求不按原 URL 向上游发送。

## 307 {#status-307}

```text
^https://old\.example\.com/(.*) 307 https://new.example.com/$1
```

含义同 `302`，状态码是 307。

## header {#header}

```text
^https://old\.example\.com/(.*) header https://new.example.com/$1
^https://old\.example\.com/(.*) https://new.example.com/$1 header
^https://old\.example\.com/(.*) https://new.example.com/$1
```

命中时请求 URL 改为目标串，请求按新 URL 继续发送；动作可写在目标之后，只写目标、不写动作时效果相同。

## url {#url}

```text
^https://old\.example\.com/(.*) url header https://new.example.com/$1
```

写法与效果同[重写行](../../url-rewrite.md#url-rewrite)的 `url` 形式。

`request-` 前缀改请求头，`response-` 前缀改响应头，无前缀改请求头；每组按其写法顺序依次作用于同一消息头。

## request- {#request-prefix}

```text
^https://api\.example\.com/ request-header-add X-Env prod
```

## response- {#response-prefix}

```text
^https://api\.example\.com/ response-header-add X-Env prod
```

## 无前缀 {#no-prefix}

```text
^https://api\.example\.com/ header-add X-Env prod
```

## header-add {#header-add}

```text
^https://api\.example\.com/ header-add X-Env prod X-Trace on
```

命中时向消息头添加这些头部，同名头部已存在时新值与原值并存。

## header-replace {#header-replace}

```text
^https://api\.example\.com/ response-header-replace Server concord
```

命中时该名头部的值替换为给出的值。

## header-del {#header-del}

```text
^https://api\.example\.com/ response-header-del Server
```

命中时删除这些头部。

## header-replace-regex {#header-replace-regex}

```text
^https://api\.example\.com/ response-header-replace-regex Server nginx concord
```

命中时对该名头部的值做正则替换，替换串中的 `$1` 等是该正则的捕获组。

正文动作多对、多路径在一行中按书写顺序依次作用于同一正文。

## request- {#request-body-prefix}

```text
^https://api\.example\.com/ request-body-json-del data.ads
```

## response- {#response-body-prefix}

```text
^https://api\.example\.com/ response-body-json-del data.ads
```

## 无前缀 {#no-body-prefix}

```text
^https://api\.example\.com/ body-json-del data.ads
```

## data.ads[0] {#key-path}

```text
^https://api\.example\.com/ response-body-json-add data.ads[0] true $.data.level 3
^https://api\.example\.com/ response-body-json-add data.vip true
^https://api\.example\.com/ response-body-json-add data.note "text"
^https://api\.example\.com/ response-body-json-add data.note hello\x20world
```

值是 JSON 值（数字、布尔、`null`、对象、数组、引号字符串），非 JSON 文本是字符串值；字符串中的 `\x20` 表示空格。

## body-replace-regex {#body-replace-regex}

```text
^https://api\.example\.com/ response-body-replace-regex "ad":true "ad":false
```

命中时对正文依次做每对正则替换，替换串中的 `$1` 等是该对正则的捕获组。

## body-json-jq {#body-json-jq}

```text
^https://api\.example\.com/ response-body-json-jq del(.data.ads)
```

命中时以该表达式变换 JSON 正文。

## body-json-add {#body-json-add}

```text
^https://api\.example\.com/ response-body-json-add data.vip true data.level 3
```

命中时把值写入各键路径，路径不存在也写入，已有值被新值覆盖。

## body-json-replace {#body-json-replace}

```text
^https://api\.example\.com/ response-body-json-replace data.vip true
```

命中时把值写入各键路径；路径不存在或当前值为 `null` 时该对不写入，其余对照常。

## body-json-del {#body-json-del}

```text
^https://api\.example\.com/ response-body-json-del data.ads data.banner
```

命中时删除这些路径。

`mock-request-body` 把数据作为请求体发往上游，`mock-response-body` 直接以数据应答；参数名不区分大小写，重复时后者生效。

## mock-request-body {#mock-request-body}

```text
^https://api\.example\.com/submit mock-request-body data-type=json data={"ok":true}
```

命中时参数给出的正文作为请求体发往上游，内容类型由 `data-type` 决定。

## mock-response-body {#mock-response-body}

```text
^https://api\.example\.com/config mock-response-body data-type=json data={"ads":false}
```

命中时直接以参数给出的正文应答，不向上游发送；状态码由 `status-code` 决定，内容类型由 `data-type` 决定。

## data-type {#data-type}

```text
^https://api\.example\.com/config mock-response-body data-type=json data={"ads":false}
```

`data-type` 是正文的内容类型，不区分大小写，缺省 `text`。

可选值：`json`、`text`、`text/event-stream`、`css`、`html`、`javascript`、`plain`、`png`、`gif`、`jpeg`、`tiff`、`svg`、`mp4`、`form-data`。

每个可选值对应一种 `Content-Type`：`json` 对应 `application/json`，`text` 与 `plain` 对应 `text/plain; charset=utf-8`。

## data {#data}

```text
^https://api\.example\.com/config mock-response-body data-type=text data=hello
^https://api\.example\.com/config mock-response-body data-type=text data="hello world"
```

`data` 是正文数据，缺省为空。

## data-path {#data-path}

```text
^https://api\.example\.com/config mock-response-body data-type=json data-path=config.json
^https://api\.example\.com/logo mock-response-body data-type=png data-path=logo.txt mock-data-is-base64=true
```

`data-path` 是文件路径，缺省无；给出时正文是该文件的内容，优先于 `data`，与 `mock-data-is-base64=true` 同写时文件内容是 base64 编码的正文。

## mock-data-is-base64 {#mock-data-is-base64}

```text
^https://api\.example\.com/logo mock-response-body data-type=png data=iVBORw0KGgo= mock-data-is-base64=true
```

`mock-data-is-base64` 取 `true` 时，`data`（或 `data-path` 的文件内容）是 base64 编码的正文，解码后是实际正文；其他值与否对应，省略时为否。

## status-code {#status-code}

```text
^https://api\.example\.com/config mock-response-body status-code=201 data=created
```

`status-code` 是 `mock-response-body` 的应答状态码，取 200–599，缺省 200；`mock-request-body` 中该参数不参与。
