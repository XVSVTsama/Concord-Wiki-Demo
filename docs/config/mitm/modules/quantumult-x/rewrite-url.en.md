---
description: "Concord MITM Quantumult X rewrite: the url and url-and-header types."
---

# `url` / `url-and-header`

## `url` {#url}

```text
^https://ads\.example\.com/ url reject-dict
```

### Position {#url-position}

### When omitted {#url-omitted}

### Matching {#url-matching}

The line is judged by the URL regex alone.

### What the type decides {#url-type}

The type after `url` decides which list the line lands in and at which stage it runs; see the type sections.

## `url-and-header` {#url-and-header}

```text
^https://api\.example\.com/ (?i)^User-Agent: MyApp url-and-header reject-200
```

### Position {#url-and-header-position}

### Request-header regex {#url-and-header-regex}

The header regex may contain spaces; it is all the text between the URL regex and `url-and-header`.

### When omitted {#url-and-header-omitted}

### Matching {#url-and-header-matching}

The line runs only when both the URL and the request-header text match.

### Request-header text {#url-and-header-text}

```text
GET /path HTTP/1.1
Host: api.example.com
User-Agent: MyApp

```

In the header text, the first line is the request line, and each following line is one `name: value`; lines end with CRLF, and a final empty line closes it.

### Request line {#url-and-header-request-line}

The request line holds only method, path, and version; the host stands on the `Host:` line right after it.

### Types it applies to {#url-and-header-types}

Every type may carry this condition, response and script types included; it is always judged against the request headers.

### Judging within a stage {#url-and-header-stage}

Within one stage, each line's header condition is judged against the headers as they were at the start of that stage.
