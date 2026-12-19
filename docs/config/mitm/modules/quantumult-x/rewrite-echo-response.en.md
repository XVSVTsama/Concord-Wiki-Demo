---
description: "Concord MITM Quantumult X rewrite: the echo-response type."
---

# `echo-response` {#echo-response}

```text
^https://api\.example\.com/ping url echo-response text/plain\r\nX-From: snippet echo-response ping.txt
```

### First header segment {#echo-response-first}

The first header segment is the Content-Type.

### Further header segments {#echo-response-rest}

Each following segment, separated by a literal `\r\n`, is `<name>: <value>`; a name may appear in several segments, all kept in the response.

### File {#echo-response-file}

The file is a relative path (a module attachment) or a URL.

### When omitted {#echo-response-omitted}

The Content-Type segment and the file are required; the other response headers may be omitted.

### `mitm.map-local` {#echo-response-target}

It lands in `mitm.map-local`.

### Response {#echo-response-response}

On a match it answers directly with that file as the body, status 200; the request does not go upstream.

### `Content-Type` {#echo-response-content-type}

### First match {#echo-response-first-match}
