---
description: "Concord MITM scripts: legacy http-request, cron, and network-changed lines."
---

# `http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true` {#legacy}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
cron 0 9 * * * script-path=daily.js,tag=daily
network-changed script-path=net.js,tag=net
```

`tag` gives the name, and the parameters are the same as in named lines.

### HTTP type value {#legacy-http-value}

The HTTP types' value is `pattern`.

### cron value {#legacy-cron-value}

The several fields of a `cron` value together form `cronexp`.

### event value {#legacy-event-value}

The `event` value is the event name.

### network-changed {#legacy-network-changed}

`network-changed` at the start of a line equals the `network-changed` event of the `event` type.

### URL pattern case {#legacy-pattern-case}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean
```

In legacy HTTP lines in modules, the URL pattern is case-insensitive. In the configuration's own legacy lines, the URL pattern is case-sensitive.
