# mock {#http-mock}

Mock returns a static response directly and the request is not sent upstream; only the first matching item in list order runs. Use a JavaScript script when a dynamic response is needed:

```yaml
http:
  mock:
    - match: ^https://api\.example\.com/ping
      text: '{"ok":true}'
      status-code: 200
      headers:
        Content-Type: application/json
```

## match {#mock-match}

```yaml
    - match: ^https://api\.example\.com/ping
```

Type: URL regex, required. The regex search-matches the full URL, case-sensitively.

## text {#mock-text}

```yaml
      text: '{"ok":true}'
```

Type: string. The response body in text form; the default `Content-Type` is `text/plain; charset=utf-8`. When omitted and the item has no `base64`, the body is empty.

## base64 {#mock-base64}

```yaml
      base64: 'CgVUZXJyeQ=='
```

Type: string, encoded with standard base64. Decoded with standard base64 it is the response body, with default `Content-Type` `application/octet-stream`; when both `text` and `base64` are given, `base64` wins.

## status-code {#mock-status-code}

```yaml
      status-code: 201
```

Type: integer. When omitted: `200`.

## headers {#mock-headers}

```yaml
      headers:
        X-Tag: [a, b]
```

Type: mapping from header name to a value or list of values; when omitted only the default `Content-Type` applies. When the value is a list, several headers of the same name are emitted and all are kept; when `Content-Type` is included, its value replaces the default from `text` / `base64`.
