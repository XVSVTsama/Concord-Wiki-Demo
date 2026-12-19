---
description: "Concord MITM scripts: type values http-request, http-response, rule, dns, cron, event, and generic."
---

# type {#type}

`type` decides when the script runs, what it receives, and how it answers. Unwritten or empty means `generic`, and values are case-insensitive.

### http-request {#type-http-request}

```text
clean = type=http-request,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
```

Runs before the request is sent. The first script whose `pattern` and header conditions both match runs; the rest do not. With `requires-body=true` it waits for the complete request body; with `false` it runs when the request headers arrive. The `$done` result can change the URL, request headers, and (when read) the request body, and can also answer with a response directly or abort the request. In the script, `$request` is that request.

### http-response {#type-http-response}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
```

Runs after the response returns, before it reaches the client. The first script whose `pattern` and header conditions both match runs. With `requires-body=true` it waits for the complete response body; with `false` it runs when the response headers arrive. The `$done` result can change the status code, response headers, and (when read) the response body, and can also abort the response. The script has both `$request` (the original request, without body) and `$response`.

### rule {#type-rule}

```text
pick = type=rule,script-path=pick.js
```

Runs when referenced by the rule `SCRIPT,pick,DIRECT`, answering whether that rule matches. `$request` is a connection information object; its fields are in the [runtime API](runtime-request-response.md#request-response). Answers with `$done({matched: true})` or `$done({matched: false})`.

### dns {#type-dns}

```text
resolve = type=dns,script-path=resolve.js
```

Runs when a `hosts` entry references the domain as `script:resolve`, answering that domain's resolution. `$domain` is the domain to resolve. Answers with an object such as `$done({address: "1.2.3.4"})`; see the forms in the [runtime API](runtime-done.md#done).

### cron {#type-cron}

```text
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
```

Runs on a schedule in local time according to `cronexp`.

#### Times missed while asleep {#type-cron-sleep}

When the device sleeps through several times, only one catch-up run happens on waking.

#### Previous run unfinished {#type-cron-overlap}

When the previous run has not finished, this run is skipped.

#### $cronexp {#type-cron-cronexp}

`$cronexp` is the original cron expression text of the line.

#### $done {#type-cron-done}

The `$done` value is shown on manual runs.

### event {#type-event}

Runs when the event named by `event-name` occurs. `$event.name` is the event name.

#### network-changed {#event-network-changed}

```text
net = type=event,event-name=network-changed,script-path=net.js
```

the network changed.

#### engine-started {#event-engine-started}

```text
net = type=event,event-name=engine-started,script-path=net.js
```

the engine started.

#### profile-reloaded {#event-profile-reloaded}

```text
net = type=event,event-name=profile-reloaded,script-path=net.js
```

the profile was reloaded.

### generic {#type-generic}

```text
clean = type=generic,script-path=clean.js
```

Runs when run manually by name. `cron` and `event` scripts can also be run manually.

#### $trigger {#type-generic-trigger}

On manual runs, `$trigger` is `"button"`.

#### $event.name {#type-generic-event-name}

On manual runs of `event` scripts, `$event.name` is `"manually"`.
