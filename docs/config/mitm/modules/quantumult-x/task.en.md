# Tasks {#task}

```text
<cron expression> <script>[,parameters…]
event-network <script>[,parameters…]
event-interaction <script>[,parameters…]
```

### Script {#script}

The script is a remote URL or a relative path (a module attachment); it is taken as the part before the first comma.

### Parameters {#parameters}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

Parameters after the script are comma-separated `name=value` pairs; parameter names are case-insensitive and are judged in the order they appear. A line that writes `require-devices` is ignored as a whole; `img-url` is an unknown parameter and has no effect.

### `mitm.script` {#task-target}

Tasks land in `mitm.script`; the run timeout is 60 seconds.

## `cron` {#cron}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
0 0 9 * * mon-fri https://cdn.test/weekday.js
```

### Five-field expression {#cron-five}

```text
<minute> <hour> <day> <month> <weekday> <script>
```

### Six-field expression {#cron-six}

```text
<second> <minute> <hour> <day> <month> <weekday> <script>
```

### Field characters {#cron-chars}

Fields consist only of letters, digits, and `*?/,-`; `#` is not accepted.

### Field forms {#cron-forms}

A field may be `*`, `?`, a single value, a comma list, an `a-b` range, or a `/step`.

### Month and weekday names {#cron-names}

```text
0 9 * jan * https://cdn.test/daily.js
0 9 * * mon-fri https://cdn.test/weekday.js
```

Months may be written `jan` to `dec`; weekdays may be written `sun` to `sat`.

### Weekday `0` and `7` {#cron-sunday}

Weekday `0` and `7` are both Sunday.

### Script form {#cron-script}

The script contains `.js` or `://`.

### When omitted {#cron-omitted}

The expression and the script are required; there is no default time.

### `cron` kind {#cron-kind}

It lands in the `cron` kind of `mitm.script`; it runs on schedule in the device's local time.

### Day and weekday both limited {#cron-day-weekday}

When both day and weekday are limited, a match on either runs it.

### While the device slept {#cron-sleep}

If the device slept through several times, it runs once on waking.

### Previous run unfinished {#cron-overlap}

If the previous run has not finished, this one is skipped.

### `$cronexp` {#cron-cronexp}

In the script, `$cronexp` is this line's cron expression split on whitespace and rejoined with single spaces; consecutive spaces and tabs are collapsed.

### Manual runs {#cron-manual}

Tasks of this kind can also be run manually.

## `event-network` {#event-network}

```text
event-network https://cdn.test/on-network.js, tag=Network
```

### Line start {#event-network-head}

`event-network` is case-insensitive.

### When omitted {#event-network-omitted}

For `event-network`, the script is required.

### `event` kind {#event-network-kind}

It lands in the `event` kind of `mitm.script`; the event is `network-changed`.

### On a network change {#event-network-run}

It runs when the network changes; `$event.name` in the script is the event name.

### Manual runs {#event-network-manual}

Tasks of this kind can also be run manually; on a manual run, `$event.name` is `"manually"`.

## `event-interaction` {#event-interaction}

```text
event-interaction https://cdn.test/manual.js, tag=Manual
```

### Line start {#event-interaction-head}

`event-interaction` is case-insensitive.

### When omitted {#event-interaction-omitted}

For `event-interaction`, the script is required.

### `generic` kind {#event-interaction-kind}

It lands in the `generic` kind of `mitm.script`.

### Manual runs {#event-interaction-run}

It runs when run manually by task name; on a manual run, `$trigger` is `"button"`.

### Task name {#event-interaction-name}

The task name comes from the `tag` parameter; without one, it is the script file name.

## `tag` {#tag}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### Value {#tag-value}

The value is the task's display name, the text after `tag=` up to the next comma; the value may contain `=`.

### Default {#tag-default}

The default is the script file name, the file-name part of the script path; anything after `?` or `#` in the path does not count into the name.

### Use of the name {#tag-use}

### Written empty {#tag-empty}

An empty `tag` leaves the name as the script file name.

### Written several times {#tag-repeated}

Written several times, the last non-empty value counts.

### Parameter-name case {#tag-case}

## `enabled` {#enabled}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

### `false` {#enabled-false}

`false` is case-insensitive and disables; other values correspond to the enabled state.

### Default {#enabled-default}

The default is enabled.

### When disabled {#enabled-disabled}

With `enabled=false` the line's task is disabled; it does not enter the run list of `mitm.script`.

### Position relative to `tag` {#enabled-position}

```text
0 9 * * * https://cdn.test/daily.js, enabled=false, tag=Daily
0 9 * * * https://cdn.test/daily.js, tag=Daily, enabled=false
```

Parameters are judged in the order they appear; this parameter acts the same before or after `tag`.

### Parameter-name case {#enabled-case}
