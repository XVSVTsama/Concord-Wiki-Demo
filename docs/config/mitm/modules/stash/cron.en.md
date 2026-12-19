# Scheduled tasks {#cron}

`cron` has the single key `script`, with script code given by name in top-level [`script-providers`](script-providers.md#script-providers):

```yaml
cron:
  script:
    - name: daily
      cron: "0 9 * * *"
      timeout: 10
script-providers:
  daily:
    url: https://cdn.test/daily.js
```

## script {#cron-script}

Type: list, each item a mapping; omitted meaning no scheduled scripts. Each item references a script in `script-providers` by `name` and triggers on a five- or six-field cron expression; list order is declaration order and items time independently.

### name {#cron-name}

```yaml
    - name: daily
```

Type: string, required; the script name and `script-providers` key; the code run comes from the same-named item's `url`, `path` or `payload`.

### cron {#script-cron}

```yaml
      cron: "0 9 * * *"
```

Type: string, required; the five fields are minute, hour, day, month, weekday, and with six fields the first field is seconds, triggered in local time. For example `*/5 * * * *` runs every 5 minutes.

Each field may be `*`, `?`, a single value, a comma list, an `a-b` range or a `/step`; months may be `jan` to `dec`, weekdays `sun` to `sat` with both `0` and `7` Sunday, and when day and weekday are both restricted either match runs it.

When the device sleeps through several times, it runs once on waking; a run is skipped while the previous one is still running.

### timeout {#cron-timeout}

```yaml
      timeout: 10
```

Type: number (seconds), decimals allowed, omitted meaning the script default timeout of `5` seconds; the per-run timeout, capped at `3600` seconds with larger values counting as `3600`, with the same meaning as [`http.script` `timeout`](script.md#script-timeout).

### argument {#cron-argument}

```yaml
      argument: "region=${args.region}"
```

Type: string, omitted meaning `undefined` (`$argument` does not appear in the script); the argument passed to the script, read as `$argument`, with `${args.<name>}` first substituted per the [fill rules](arguments.md#args-fill).
