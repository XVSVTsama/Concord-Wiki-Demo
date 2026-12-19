# 头部重写 {#header-rewrite}

`[Header Rewrite]` 在请求转发前或响应返回前修改 HTTP 头部。

```text
[Header Rewrite]
http-request ^http://example.com header-add DNT 1
http-request ^http://example.com header-del Cookie
http-request ^http://example.com header-replace User-Agent Unknown
http-response ^http://example.com header-replace-regex Date 2022 2023
```

每行依次是方向、URL 正则、动作、字段和参数；`header-text-replace` 例外：不带字段名，动作后直接写整头正则与替换文本。方向可以省略，省略时为 `http-request`。HTTPS 必须先启用对应主机的 MITM。

## 动作 {#actions}

| 动作 | 作用 |
| --- | --- |
| `header-add` | 追加一行头部，即使字段已存在 |
| `header-del` | 删除该字段 |
| `header-replace` | 替换字段值；字段不存在时不操作 |
| `header-replace-regex` | 用正则和替换模板替换字段值；字段不存在时不操作 |
| `header-text-replace` | 对整个请求头或响应头文本（含请求行或状态行）做正则替换，可改方法、路径或状态码，但不改 Host |

```text
[Header Rewrite]
^http://example.com header-del DNT
^http://example.com header-add DNT 1
```

需要“存在则替换，不存在则添加”时，可按上例连续使用 `header-del` 和 `header-add`。`Content-Length` 或 `Transfer-Encoding` 在解析时会被直接拒绝，该行不生效；不要用重写改变消息分帧。