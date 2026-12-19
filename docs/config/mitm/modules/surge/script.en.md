# Scripts {#script}

Each line in `[Script]` declares a JavaScript script. Scripts can be triggered by HTTP requests/responses, rules, DNS, system events, timers or manual invocation.

```text
[Script]
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
pick = type=rule,script-path=pick.js
resolve = type=dns,script-path=resolve.js
```

The declaration format is `name = comma-separated key=value`; `script-path` is required: an HTTP(S) URL is downloaded and cached as a remote script, and any other value must be an attachment key in this module's `attachments`; when the attachment is missing the script line is ignored.

## Script types {#types}

| `type` | Trigger | Required parameters |
| --- | --- | --- |
| `http-request` | Before the request is forwarded | `pattern` |
| `http-response` | Before the response is returned | `pattern` |
| `rule` | Referenced by a `SCRIPT` rule | none |
| `dns` | Referenced by `script:<name>` in `[Host]` | none |
| `event` | System event | `event-name` |
| `cron` | Scheduled run | `cronexp` |
| `generic` | Manual run, shortcut or panel invocation | none |

## Common parameters {#parameters}

- `pattern`: regex matching the request URL for HTTP scripts. At most one matching request script and one matching response script run per request.
- `requires-body=true`: buffers the complete request or response body, allowing the script to read and replace the body.
- `max-size=<bytes>`: limits the body size for `requires-body`.
- `timeout=<seconds>`: maximum script execution time, default 5 seconds.
- `argument=<text>` / `argument-json=<JSON>`: provides `$argument` to the script.
- `binary-body-mode=true`: provides `body` in binary form; `full-header-mode=true`: provides `headers` as an array of entries.
- `enable=false` / `enabled=false`: does not run the line.

HTTP body scripts buffer the complete body; enable `requires-body` only when needed. `event-name` for `event` accepts only `network-changed`, `engine-started` and `profile-reloaded`; `notification` is refused. `script-update-interval`, `engine` and `debug` are not read and have no effect when written.
