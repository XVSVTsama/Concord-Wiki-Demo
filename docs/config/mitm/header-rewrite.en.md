---
description: "Concord MITM rewrite line header-rewrite: adding, deleting, and replacing request and response headers."
---

# header-rewrite {#header-rewrite}

```text
^https://api\.example\.com/ header-add X-Client concord
http-response ^https://api\.example\.com/ header-del X-Powered-By
http-response ^https://api\.example\.com/ response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

## Direction prefix {#header-rewrite-direction}

The direction prefix defaults to `http-request`. Prefixes and action names are case-insensitive.

## Execution order {#header-rewrite-order}

All matching lines run in list order. Later lines see the head as earlier lines changed it.

## Value takes the rest of the line {#header-rewrite-value-to-end}

The value in `header-add` and `header-replace` takes all remaining text to the end of the line and may contain spaces.

## Regex replacement {#header-rewrite-regex}

Regex replacement may reference capture groups. When the target header of `header-replace-regex` is absent or does not match, the head is unchanged.

## Header name case {#header-rewrite-name-case}

Header actions look headers up by name case-insensitively.

## Whole-head replacement {#header-rewrite-whole-head}

```text
http-request ^https://api\.example\.com/legacy header-text-replace "^GET " "POST "
http-response ^https://api\.example\.com/ header-text-replace "^HTTP/1\.1 404" "HTTP/1.1 200"
```

After whole-head replacement, the request method and path and the response status code may differ from the originals, and the path starts with `/`. The target host remains the original host.

## header-add {#header-add}

```text
http-request ^https://api\.example\.com/ header-add X-Client concord
```

Append a header. An existing header of the same name stays alongside, not overwritten

## header-replace {#header-replace}

```text
http-request ^https://api\.example\.com/ header-replace User-Agent MyApp/2.0 (iPhone)
```

Replace all values of the named header with this one. The headers stay unchanged when that header was not there to begin with

## header-del {#header-del}

```text
http-response ^https://api\.example\.com/ header-del X-Powered-By
```

Delete all values of the named header. The headers stay unchanged when it was not there to begin with

## header-replace-regex {#header-replace-regex}

```text
http-request ^https://api\.example\.com/ header-replace-regex Cookie "session=([0-9a-f]+)" "session=$1; theme=dark"
```

Regex-replace each value of the named header, replacing every match in the value

## header-text-replace {#header-text-replace}

```text
http-request ^https://api\.example\.com/legacy header-text-replace "^GET " "POST "
```

Regex-replace the whole header text, replacing every match; the method, path, status code, and headers may be changed
