# Map Local {#map-local}

`[Map Local]` generates an HTTP response directly when the URL matches, without sending a request upstream.

```text
[Map Local]
^http://surgetest\.com/json data-type=text data="{}" status-code=500
^http://surgetest\.com/gif data-type=tiny-gif
^http://surgetest\.com/file data-type=file data="data/map-local.json" header="a:b|foo:bar"
^http://surgetest\.com/base64 data="dGVzdA==" data-type=base64
```

The first parameter of each line is a regex matching the full URL; the rest are space-separated parameters. Only requests handled by the HTTP engine apply; HTTPS requires enabling MITM for the host.

## Parameters {#parameters}

| Parameter | Description |
| --- | --- |
| `data-type` | `file` (default), `text`, `json`, `tiny-gif` or `base64` |
| `data` | File path/URL, text content or Base64 data; ignored for `tiny-gif` |
| `header` | Response headers, multiple `field:value` items separated by `| ` |
| `status-code` | Response status code, default 200, range 200–999 |

`data-type=json` answers as JSON text (`Content-Type: application/json`). For `data-type=file`, a URL `data` is downloaded and cached, and any other value must be an attachment key in this module's `attachments`; a missing attachment makes the line ignored. `update-interval` is not read and writing it has no effect. When `header` is not given, `Content-Type` is inferred from the data type or file extension.
