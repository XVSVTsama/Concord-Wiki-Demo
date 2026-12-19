---
description: "Concord MITM rewrite lines: url-rewrite, header-rewrite, body-rewrite, map-local, request-body-mock, $1, and request-head/response-head."
---

# Rewrite lines {#rewrite}

```text
^https://ads\.example\.com/ reject-dict
```

The HTTPS host is in [`hostname`](hostname.md#hostname) and the device trusts the CA. Plaintext HTTP is not decrypted.

## Five lists {#five-lists}

`url-rewrite`, `header-rewrite`, `body-rewrite`, `map-local`, `request-body-mock`

## Blank and comment lines {#blank-and-comment-lines}

```text
# comment

```

### Execution order {#execution-order}

**Request header rewrite → URL rewrite and Map Local → request body mock → request body rewrite → request scripts**; **Response header rewrite → response body rewrite → response scripts**

### First match {#first-match}

`url-rewrite`, `map-local`, `request-body-mock`. The three kinds above run only the first matching line.

### All matches {#all-matches}

`header-rewrite`, `body-rewrite`. The two kinds above run all lines in list order. Later lines see what earlier lines changed.

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
http-response ^https://api\.example\.com/ "a b" "c d"
http-request ^https://api\.example\.com/\d+ header-add X-Id "a\"b"
^https://api\.example\.com/config data-type=json data="{"k":1}"
^(?i)https://ads\.example\.com/ reject-dict
```

A line matches when its URL regex matches any part of the whole URL; `^` limits the match to the start. Regexes are case-sensitive by default. `(?i)` means case-insensitive.

## $1 {#ref-1}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

Capture group 1; empty when the group did not participate in the match.

## $2 {#ref-2}

```text
^https://old\.example\.com/([^/]+)/(.*)$ https://new.example.com/$2 header
```

Capture group 2; empty when the group did not participate in the match.

## ${host} {#ref-name}

```text
^https://(?<host>[^.]+)\.example\.com/ https://example.com/${host} header
```

The content of the named capture group `(?<host>…)`

## $& {#ref-amp}

```text
^https://api\.example\.com/.*$ https://new.example.com/$& header
```

For `$&`, the whole matched text.

## $0 {#ref-0}

```text
^https://api\.example\.com/.*$ https://new.example.com/$0 header
```

For `$0`, the whole matched text.

## $` {#ref-backtick}

```text
^https://api\.example\.com/.*$ https://new.example.com/$` header
```

The text before the match

## $' {#ref-quote}

```text
^https://api\.example\.com/.*$ https://new.example.com/$' header
```

The text after the match

## $_ {#ref-underscore}

```text
^https://api\.example\.com/.*$ https://new.example.com/$_ header
```

The whole text being replaced

## $$ {#ref-dollar}

```text
^https://api\.example\.com/ https://new.example.com/$$ header
```

A literal `$`

`header-rewrite`, `body-rewrite`, `map-local`, `request-body-mock`, HTTP scripts The corresponding form in `url-rewrite` is `url-and-header`.

## request-head {#request-head}

```text
http-request ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." header-add X-Seen yes
```

Both request and response rules may carry it; judged against the request head text.

## response-head {#response-head}

```text
http-response ^https://api\.example\.com/ response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

Response rules may carry it; judged against the response head text.

## Both conditions together {#both-head-conditions}

```text
http-response ^https://api\.example\.com/ request-head "(?i)^X-App-Version: 2\." response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

The two conditions may appear together, and the line runs when both match. Each kind appears at most once, and condition names are case-insensitive.

## Head text {#head-text}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
Content-Type: application/json

```

Lines end with CRLF, and a blank line ends the text.

### Request line {#head-text-request-line}

```text
GET /api/list?page=1 HTTP/1.1
Host: api.example.com
```

The request line holds only the method, path, and version, without the host. The host is in the `Host:` line right after it.

### Status line {#head-text-status-line}

```text
HTTP/1.1 404 Not Found
```

### Header name form {#head-text-header-names}

```text
Content-Type: application/json
```

Header names take capitalized form.

## When judged {#head-condition-timing}

Within a stage, every line's header conditions are judged against the head as it was at the start of the stage. Rewrites run earlier in the stage do not change the head later lines are judged against.
