---
description: "Concord MITM Quantumult X rewrite: the 302 and 307 types."
---

# `302` / `307`

## `302` {#302}

```text
^http://example\.com/(.*)$ url 302 https://example.com/$1
```

### Target {#302-target-value}

The value is one target, containing no spaces; the target is required; there is no default target.

### `mitm.url-rewrite` {#302-target}

It lands in `mitm.url-rewrite`.

### Response {#302-response}

On a match it answers 302 with an empty body.

### `Location` {#302-location}

`Location` is the result of replacing the part of the URL the regex matched with the target; the unmatched parts before and after are kept.

### Capture groups {#302-capture}

The target may reference capture groups, as `$1` above.

### Later stages {#302-later}

The request does not go upstream; Map Local and the later stages do not run.

## `307` {#307}

```text
^http://example\.com/(.*)$ url 307 https://example.com/$1
```

### Target {#307-target-value}

### `mitm.url-rewrite` {#307-target}

### Response {#307-response}

On a match it answers 307; otherwise as `302`.
