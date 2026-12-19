---
description: "Concord MITM script parameters: script-path, timeout, argument, and argument-json."
---

# script-path / timeout / argument / argument-json

## script-path {#script-path}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js
```

The path of the script file that runs when the line runs, required, relative to the resource directory (`mitm/resources/` under the home directory). In module lines a remote URL may stand here; see [modules](modules/index.md).

## timeout {#timeout}

The timeout of one run, in seconds, decimals allowed, a positive value, default `5` seconds. Runs of every type are limited by this value. HTTP types, `rule` and `dns` allow at most `60` seconds; `cron`, `event` and `generic` at most `3600` seconds; larger values count as the cap, and waiting before the run counts toward the timeout.

#### http-request {#timeout-http-request}

```text
a = type=http-request,pattern=^https://api\.example\.com/,timeout=60,script-path=a.js
```

#### http-response {#timeout-http-response}

```text
a = type=http-response,pattern=^https://api\.example\.com/,timeout=60,script-path=a.js
```

#### rule {#timeout-rule}

```text
pick = type=rule,timeout=60,script-path=pick.js
```

#### dns {#timeout-dns}

```text
resolve = type=dns,timeout=60,script-path=resolve.js
```

#### cron {#timeout-cron}

```text
daily = type=cron,cronexp="0 9 * * *",timeout=3600,script-path=daily.js
```

#### event {#timeout-event}

```text
net = type=event,event-name=network-changed,timeout=3600,script-path=net.js
```

#### generic {#timeout-generic}

```text
a = type=generic,timeout=3600,script-path=a.js
```

## argument {#argument}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument="region=CN,level=2"
```

A string argument passed to the script, read as `$argument`.

## argument-json {#argument-json}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument-json="{\"region\":\"CN\"}"
```

A JSON parameter passed to the script, read as `$argument`.

### Type {#argument-json-types}

The type of `$argument` matches the JSON: object, array, number, boolean, string

### Written together with argument {#argument-json-with-argument}

When written together with `argument`, `$argument` takes the `argument-json` value.

### argument-json=null {#argument-json-null}

With `argument-json=null`, `$argument` does not appear.
