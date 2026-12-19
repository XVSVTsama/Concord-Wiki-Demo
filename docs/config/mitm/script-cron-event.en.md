---
description: "Concord MITM script parameters: cronexp, event-name, and tag."
---

# Scheduling and identifiers

## cronexp {#cronexp}

```text
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0 0 9 * * *",script-path=daily.js
daily = type=cron,cronexp="0,30 9-17 * * mon-fri",script-path=daily.js
daily = type=cron,cronexp="*/15 * * * *",script-path=daily.js
daily = type=cron,cronexp="0 9 ? * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * jan mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 0",script-path=daily.js
daily = type=cron,cronexp="0 9 * * 7",script-path=daily.js
daily = type=cron,cronexp="0 9 1 * mon",script-path=daily.js
daily = type=cron,cronexp="0 9 * * mon-fri",script-path=daily.js
```

The run-time expression for `cron` scripts, required. Five fields: minute hour day month weekday. With six fields, the first is seconds. `*`, `?`, a single value, a comma list, an `a-b` range, a `/step`. Months may be `jan` to `dec`, weekdays `sun` to `sat`; weekday `0` and `7` are both Sunday. When both day and weekday are restricted, either one matching fires. Run times follow the device's local time.

## event-name {#event-name}

The event name an `event` script runs on, required. `network-changed`, `engine-started`, `profile-reloaded`

## tag {#tag}

```text
http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true
```

The name of a legacy line.

### Named lines {#tag-named-line}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js
```

### Legacy line without tag {#tag-legacy-omitted}

When omitted, the name is the script file name or the value after the type, as below. HTTP types, `cron` and `event` use the script file name; `generic`, `rule` and `dns` use the value after the type, or the file name when there is no value.

#### http-request {#tag-legacy-http-request}

#### http-response {#tag-legacy-http-response}

#### cron {#tag-legacy-cron}

#### event {#tag-legacy-event}

#### generic {#tag-legacy-generic}

#### rule {#tag-legacy-rule}

#### dns {#tag-legacy-dns}
