---
description: "Concord MITM rewrite line url-rewrite: URL replacement, redirects, and reject actions."
---

# url-rewrite {#url-rewrite}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
^https://ads\.example\.com/ reject-img
^https://ads\.example\.com/ reject-dict
^https://tracker\.example\.com/ _ reject
^https://tracker\.example\.com/ reject _
^https://api\.example\.com/config url reject-dict
^https://api\.example\.com/ "(?i)^User-Agent: .*OldApp" url-and-header reject-200
```

Only the first matching line runs. Action names are lowercase only. The default action `header`: rewrite the URL and keep sending. `_` stands in for the replacement URL; same effect. Runs when both the URL and the request header text match.

## Replacement scope {#url-rewrite-replacement-scope}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ header
```

The replacement URL replaces only the matched part; the unmatched text before and after is kept. Capture group references may be used.

## `header` / `302` / `307` {#url-rewrite-with-replacement}

`header`, `302`, `307`. The replacement URL is required and is not `_`.

## `reject` / `reject-200` / `reject-img` / `reject-tinygif` / `reject-dict` / `reject-array` {#url-rewrite-reject-actions}

These actions carry no replacement URL.

## After header {#after-header-action}

After a `header` rewrite, Map Local matching is judged against the new URL. `url-rewrite` does not run again.

## After a reject or redirect {#after-reject-or-redirect}

Rejects and redirects answer directly. Map Local and the later stages no longer run.

## header {#header}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

Rewrite the request URL and keep sending, without telling the client

## 302 {#302}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 302
```

Answer 302, with `Location` set to the replacement URL and an empty body

## 307 {#307}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
```

Answer 307; otherwise the same as `302`

## reject {#reject}

```text
^https://tracker\.example\.com/ _ reject
```

Answer with a 404 empty response; nothing goes upstream

## reject-200 {#reject-200}

```text
^https://api\.example\.com/ _ reject-200
```

Answer with a 200 empty response

## reject-img {#reject-img}

```text
^https://ads\.example\.com/banner reject-img
```

For `reject-img`, answer 200 with a 1×1 GIF, `Content-Type: image/gif`

## reject-tinygif {#reject-tinygif}

```text
^https://ads\.example\.com/banner reject-tinygif
```

For `reject-tinygif`, answer 200 with a 1×1 GIF, `Content-Type: image/gif`

## reject-dict {#reject-dict}

```text
^https://ads\.example\.com/ reject-dict
```

Answer 200 with `{}`, `Content-Type: application/json`

## reject-array {#reject-array}

```text
^https://ads\.example\.com/list reject-array
```

Answer 200 with `[]`, `Content-Type: application/json`
