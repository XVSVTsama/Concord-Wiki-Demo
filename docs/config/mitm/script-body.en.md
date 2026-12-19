---
description: "Concord MITM script parameters: requires-body, binary-body-mode, full-header-mode, and max-size."
---

# Runtime options

## requires-body {#requires-body}

How HTTP scripts read the body, default `false`.

#### true {#requires-body-true}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
```

Runs after the body has been read completely. The body is in `$request.body` or `$response.body`.

##### Content-Encoding {#requires-body-encoding}

When the body carries `Content-Encoding`, the script reads the decoded body. When the script does not change the body, the original encoding is sent as-is.

#### false {#requires-body-false}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=false,script-path=clean.js
```

Runs as soon as the head arrives. `$request.body` and `$response.body` do not appear.

### Value spellings {#requires-body-spellings}

`true`, `1`, `yes`, `false`, `0`, `no`. The spellings above are case-insensitive, and an empty value is `false`. `binary-body-mode` and `full-header-mode` work the same way.

### Empty body {#requires-body-empty}

When the body is empty, the `body` property does not appear even with `true`.

## binary-body-mode {#binary-body-mode}

The form of `body` in HTTP scripts, default `false`. Used together with `requires-body=true`, `body` takes the forms below.

#### false {#binary-body-mode-false}

```text
raw = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,binary-body-mode=false,script-path=raw.js
```

`body` is a string.

#### true {#binary-body-mode-true}

```text
raw = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,binary-body-mode=true,script-path=raw.js
```

`body` is a `Uint8Array` and can be read directly. A returned body may also be an `ArrayBuffer` or a view of one.

### Quantumult X module lines {#binary-body-mode-quantumult-x}

In Quantumult X module lines, `body` is a string, or bytes when not UTF-8. There is also `bodyBytes` (an `ArrayBuffer`).

## full-header-mode {#full-header-mode}

The form of `headers` in HTTP scripts, default `false`.

#### false {#full-header-mode-false}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,full-header-mode=false,script-path=clean.js
```

`headers` is an object keyed by canonical header names, with repeated values joined by `, `. Reading and writing by name is case-insensitive.

#### true {#full-header-mode-true}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,full-header-mode=true,script-path=clean.js
```

`headers` is an array of `{field, value}` entries sorted by name. Repeated values each take one entry.

### headers returned by $done {#full-header-mode-done}

In both forms, `headers` returned by `$done` may be written as an object or an entry array.

### trailers {#full-header-mode-trailers}

Response `trailers` take the same form. They appear when the complete body was read and they exist.

## max-size {#max-size}

The upper limit of the body the script can read, in bytes, with `limits.max-body-size` as its default value. For HTTP types, and effective with `requires-body=true`.

#### 0 {#max-size-0}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=0,script-path=big.js
```

Unwritten or `0`: the limit is `limits.max-body-size`.

#### max-size=1048576 {#max-size-positive}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=1048576,script-path=big.js
```

A positive number: that value is the limit, but no more than `limits.body-buffer`.

#### -1 {#max-size-minus-1}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=-1,script-path=big.js
```

`-1`: the full `limits.body-buffer`.

A body a script returns through `$done` that the message goes on with (including a direct answer) counts against `limits.body-buffer` until sent; when there is no room the run counts as failed, the message goes on as it came, and a request the script was to answer directly goes to the upstream server instead.
