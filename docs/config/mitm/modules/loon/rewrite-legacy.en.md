# Rewrite (legacy syntax) {#rewrite-legacy}

```text
<URL regex> [-|_] <action> <values…>
```

Legacy rewrites handle only HTTP or already-decrypted HTTPS, and run before rule matching. A URL-type rewrite continues by sending the modified request; 302, 307 and the `reject` family generate a response directly.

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

Action names are case-insensitive.

On a match the request is answered at once and no longer sent upstream.

## reject {#reject}

```text
^https://ads\.example\.com/ reject
```

Rejects the request, without producing an HTTP response body either.

## reject-drop {#reject-drop}

```text
^https://ads\.example\.com/ reject-drop
```

For `reject-drop`, the response is the same as `reject`.

## reject-no-drop {#reject-no-drop}

```text
^https://ads\.example\.com/ reject-no-drop
```

For `reject-no-drop`, the response is the same as `reject`.

## reject-200 {#reject-200}

```text
^https://ads\.example\.com/ reject-200
```

Answers with 200 and an empty body.

## reject-img {#reject-img}

```text
^https://ads\.example\.com/.*\.png reject-img
```

Answers with a 1×1 GIF.

## reject-tinygif {#reject-tinygif}

```text
^https://ads\.example\.com/.*\.png reject-tinygif
```

The response is the same as `reject-img`.

## reject-dict {#reject-dict}

```text
^https://api\.example\.com/ads reject-dict
```

Answers with `{}`.

## reject-array {#reject-array}

```text
^https://api\.example\.com/list reject-array
```

Answers with `[]`.

## reject-video {#reject-video}

```text
^https://ads\.example\.com/.*\.mp4 reject-video
```

Answers with 200, an empty body, and content type `video/mp4`.

`$1` and the like in the target string are capture groups of the URL regex.

## ^https://old\.example\.com/(.*) https://new.example.com/$1 302 {#action-after-target}

```text
^https://old\.example\.com/(.*) https://new.example.com/$1 302
```

The action can be written after the target.

## ^https://old\.example\.com/(.*) https://new.example.com/$1 {#target-only}

```text
^https://old\.example\.com/(.*) https://new.example.com/$1
```

With only the target written, the effect is the same as `header`.

## 302 {#status-302}

```text
^https://old\.example\.com/(.*) 302 https://new.example.com/$1
^https://old\.example\.com/(.*) https://new.example.com/$1 302
```

On a match it answers with 302, `Location` is the target string, and the request is not sent upstream under the original URL.

## 307 {#status-307}

```text
^https://old\.example\.com/(.*) 307 https://new.example.com/$1
```

The meaning is the same as `302`, with status code 307.

## header {#header}

```text
^https://old\.example\.com/(.*) header https://new.example.com/$1
^https://old\.example\.com/(.*) https://new.example.com/$1 header
^https://old\.example\.com/(.*) https://new.example.com/$1
```

On a match the request URL becomes the target string and the request continues under the new URL; the action can be written after the target, and with only the target and no action the effect is the same.

## url {#url}

```text
^https://old\.example\.com/(.*) url header https://new.example.com/$1
```

The form and effect are the same as the `url` form of [Rewrite lines](../../url-rewrite.md#url-rewrite).

The `request-` prefix changes request headers, the `response-` prefix changes response headers, and no prefix changes request headers; each group acts on the same message headers in written order.

## request- {#request-prefix}

```text
^https://api\.example\.com/ request-header-add X-Env prod
```

## response- {#response-prefix}

```text
^https://api\.example\.com/ response-header-add X-Env prod
```

## No prefix {#no-prefix}

```text
^https://api\.example\.com/ header-add X-Env prod
```

## header-add {#header-add}

```text
^https://api\.example\.com/ header-add X-Env prod X-Trace on
```

On a match these headers are added to the message headers, and where a header of the same name already exists the new value coexists with the old.

## header-replace {#header-replace}

```text
^https://api\.example\.com/ response-header-replace Server concord
```

On a match the value of that header is replaced by the given value.

## header-del {#header-del}

```text
^https://api\.example\.com/ response-header-del Server
```

On a match these headers are deleted.

## header-replace-regex {#header-replace-regex}

```text
^https://api\.example\.com/ response-header-replace-regex Server nginx concord
```

On a match a regex replacement is applied to that header's value, and `$1` and the like in the replacement string are capture groups of that regex.

Multiple pairs and paths of a body action in one line act on the same body in written order.

## request- {#request-body-prefix}

```text
^https://api\.example\.com/ request-body-json-del data.ads
```

## response- {#response-body-prefix}

```text
^https://api\.example\.com/ response-body-json-del data.ads
```

## No prefix {#no-body-prefix}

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

Values are JSON values (number, boolean, `null`, object, array, quoted string), and non-JSON text is a string value; `\x20` in a string stands for a space.

## body-replace-regex {#body-replace-regex}

```text
^https://api\.example\.com/ response-body-replace-regex "ad":true "ad":false
```

On a match each pair of regex replacement is applied to the body in turn, and `$1` and the like in the replacement string are capture groups of that pair's regex.

## body-json-jq {#body-json-jq}

```text
^https://api\.example\.com/ response-body-json-jq del(.data.ads)
```

On a match the JSON body is transformed by that expression.

## body-json-add {#body-json-add}

```text
^https://api\.example\.com/ response-body-json-add data.vip true data.level 3
```

On a match values are written to each key path, written even where the path does not exist, and an existing value is overwritten by the new value.

## body-json-replace {#body-json-replace}

```text
^https://api\.example\.com/ response-body-json-replace data.vip true
```

On a match values are written to each key path; where the path does not exist or the current value is `null` that pair is not written, and the other pairs proceed as usual.

## body-json-del {#body-json-del}

```text
^https://api\.example\.com/ response-body-json-del data.ads data.banner
```

On a match these paths are deleted.

`mock-request-body` sends the data upstream as the request body and `mock-response-body` answers directly with the data; parameter names are case-insensitive, and where repeated the later one takes effect.

## mock-request-body {#mock-request-body}

```text
^https://api\.example\.com/submit mock-request-body data-type=json data={"ok":true}
```

On a match the body given by the parameters is sent upstream as the request body, and the content type is decided by `data-type`.

## mock-response-body {#mock-response-body}

```text
^https://api\.example\.com/config mock-response-body data-type=json data={"ads":false}
```

On a match it answers directly with the body given by the parameters and does not send upstream; the status code is decided by `status-code` and the content type by `data-type`.

## data-type {#data-type}

```text
^https://api\.example\.com/config mock-response-body data-type=json data={"ads":false}
```

`data-type` is the body's content type, case-insensitive, defaulting to `text`.

Allowed values: `json`, `text`, `text/event-stream`, `css`, `html`, `javascript`, `plain`, `png`, `gif`, `jpeg`, `tiff`, `svg`, `mp4`, `form-data`.

Each allowed value corresponds to a `Content-Type`: `json` to `application/json`, `text` and `plain` to `text/plain; charset=utf-8`.

## data {#data}

```text
^https://api\.example\.com/config mock-response-body data-type=text data=hello
^https://api\.example\.com/config mock-response-body data-type=text data="hello world"
```

`data` is the body data, empty by default.

## data-path {#data-path}

```text
^https://api\.example\.com/config mock-response-body data-type=json data-path=config.json
^https://api\.example\.com/logo mock-response-body data-type=png data-path=logo.txt mock-data-is-base64=true
```

`data-path` is a file path, absent by default; given, the body is that file's content and takes precedence over `data`, and written together with `mock-data-is-base64=true` the file content is the base64-encoded body.

## mock-data-is-base64 {#mock-data-is-base64}

```text
^https://api\.example\.com/logo mock-response-body data-type=png data=iVBORw0KGgo= mock-data-is-base64=true
```

When `mock-data-is-base64` is `true`, `data` (or the file content of `data-path`) is the base64-encoded body and the decoded form is the actual body; other values correspond to no, and omitted it is no.

## status-code {#status-code}

```text
^https://api\.example\.com/config mock-response-body status-code=201 data=created
```

`status-code` is the response status code of `mock-response-body`, from 200 to 599, defaulting to 200; in `mock-request-body` that parameter does not take part.
