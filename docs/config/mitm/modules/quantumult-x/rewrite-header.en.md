---
description: "Concord MITM Quantumult X rewrite: the request-header and response-header types."
---

# `request-header` / `response-header`

## `request-header` {#request-header}

```text
^https://api\.example\.com/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: MyApp$2
```

### Spaces {#request-header-spaces}

Both may contain spaces; the regex is the text before the first `request-header ` separator.

### When omitted {#request-header-omitted}

The regex is required; the replacement may be empty, deleting the matched text.

### Request direction of `mitm.header-rewrite` {#request-header-target}

It lands in the request direction of `mitm.header-rewrite`; it runs at the request-header rewrite stage, before URL rewrite.

### Replacement scope {#request-header-scope}

The regex replaces over the whole request-header text, request line and all headers; every match is replaced, and the replacement may reference capture groups.

### What can change {#request-header-changes}

Method, path, and headers can change this way; the target host stays the original one.

### Run order {#request-header-order}

## `response-header` {#response-header}

```text
^https://api\.example\.com/ url response-header X-Ad: .+\r\n response-header X-Ad: none\r\n
```

### Spaces {#response-header-spaces}

### When omitted {#response-header-omitted}

### Response direction of `mitm.header-rewrite` {#response-header-target}

It lands in the response direction of `mitm.header-rewrite`; it runs at the response-header rewrite stage, before response-body rewrite; the regex and replacement may contain spaces, and the replacement may be empty.

### Replacement scope {#response-header-scope}

The regex replaces over the whole response-header text, status line and all headers; every match is replaced, and the replacement may reference capture groups.

### What can change {#response-header-changes}

Status code and headers can change this way.

### Run order {#response-header-order}
