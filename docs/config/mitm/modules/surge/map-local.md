# 本地文件映射 {#map-local}

`[Map Local]` 在 URL 命中时直接生成 HTTP 响应，不向上游发送请求。

```text
[Map Local]
^http://surgetest\.com/json data-type=text data="{}" status-code=500
^http://surgetest\.com/gif data-type=tiny-gif
^http://surgetest\.com/file data-type=file data="data/map-local.json" header="a:b|foo:bar"
^http://surgetest\.com/base64 data="dGVzdA==" data-type=base64
```

每行第一个参数是匹配完整 URL 的正则，后面是空格分隔的参数。仅经过 HTTP 引擎的请求适用；HTTPS 必须先启用对应主机的 MITM。

## 参数 {#parameters}

| 参数 | 说明 |
| --- | --- |
| `data-type` | `file`（默认）、`text`、`json`、`tiny-gif` 或 `base64` |
| `data` | 文件路径/URL、文本内容或 Base64 数据；`tiny-gif` 忽略 |
| `header` | 返回头部，多个 `字段:值` 用 `|` 分隔 |
| `status-code` | 返回状态码，默认 200，范围 200–999 |

`data-type=json` 按 JSON 文本应答（`Content-Type: application/json`）。`file` 类型的 `data` 写 URL 时下载并缓存，其他值必须是本模块 `attachments` 中的附件键，缺少附件时该行被忽略；`update-interval` 不被读取，写也无效果。未提供 `header` 时，按数据类型或文件扩展名推断 `Content-Type`。