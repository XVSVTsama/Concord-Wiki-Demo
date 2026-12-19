---
description: "Concord MITM rewrite line body-rewrite: regex and jq replacement in request and response bodies."
---

# body-rewrite {#body-rewrite}

```text
http-response-jq ^https://api\.example\.com/user .vip = true | .level = 9
```

## Direction prefix {#body-rewrite-direction}

The direction prefix is required.

## Execution order {#body-rewrite-order}

All matching lines run in list order. Later lines see the body as earlier lines changed it.

## Compressed bodies {#body-rewrite-compressed}

Compressed bodies take part in matching and rewriting as decoded text. The rewritten body is UTF-8 text without `Content-Encoding`.

## Regex form {#正则形式}

```text
http-response ^https://api\.example\.com/ "vip":false "vip":true "level":0 "level":9
http-request ^https://api\.example\.com/login "password":"[^"]*" "password":""
```

### Pairs {#body-regex-pairs}

Body patterns and replacements come in pairs, and there may be several pairs. Pairs run in order, and a later pair sees the result of the earlier one.

### ^ and $ {#body-regex-line-anchors}

`^` and `$` match the start and end of each line.

### . and (?s) {#body-regex-dot}

`.` does not cross lines. `(?s)` makes it cross lines.

### All matches {#body-regex-all-matches}

All matches in the body are replaced. Replacements may reference capture groups.

### Patterns and replacements with spaces {#body-regex-quoting}

```text
http-response ^https://api\.example\.com/ "vip": false "vip": true
```

## jq form {#jq-形式}

```text
http-request-jq ^https://api\.example\.com/track del(.device_id)
http-response-jq ^https://api\.example\.com/user .vip = true | .level = 9
```

### Expression takes the rest of the line {#body-jq-expression}

The jq expression takes all remaining text to the end of the line and may contain spaces and quotes. When enclosed as a whole in a pair of quotes, the quotes are removed.

### Single JSON value {#body-jq-single-value}

The body is a single JSON value. The first value the expression produces becomes the new body.

### empty {#body-jq-empty}

```text
http-response-jq ^https://api\.example\.com/ empty
```

When the expression produces no output, as with `empty`, the body stays as it was.

### Nesting depth and time limit {#body-jq-limits}

Body JSON nesting depth is at most 127 levels. Each jq execution has a 5-second time budget; preliminary work such as reading and queuing the body does not count against that budget, so the whole body-rewrite stage may take longer than 5 seconds.
