# script {#http-script}

HTTP scripts run JavaScript in the request or response phase. Each item is a mapping whose `name` refers to the script of the same name in `script-providers`:

```yaml
http:
  script:
    - match: ^https://api\.example\.com/
      name: clean
      type: response
      require-body: true
      timeout: 10
```

## name {#script-name}

```yaml
      name: clean
```

Type: string, required; the script name, also the key in `script-providers`. The body comes from the same-named item's `url`, `path` or `payload`, and one `name` may appear in several items attached to different `match` and `type` values. An undeclared script name makes the item rejected and ignored.

## type {#script-type}

```yaml
      type: response
```

Values: `request` or `response`, required. `request` runs before the request is sent; `response` runs after the response returns and before it is handed to the client; within one stage only the first matching script in list order runs.

## match {#script-match}

```yaml
      match: ^https://api\.example\.com/
```

Type: URL regex, required; search-matches the full URL, case-sensitively. Under `type: response` it matches the final upstream URL after the request script and URL rewrite.

## require-body {#script-require-body}

```yaml
      require-body: true
```

Type: boolean, omitted meaning `false`; `true` waits for the complete body before running, with the body in `$request.body` or `$response.body`; `false` runs as soon as headers arrive and `body` does not appear. `binary-mode` and `max-size` take effect only when the body is read. The script is skipped when the body exceeds the limit, has an unsuitable encoding or is not text; a lower-level read failure preserves the failing stream and does not guarantee continued passthrough.

## binary-mode {#script-binary-mode}

```yaml
      binary-mode: true
```

Type: boolean, omitted meaning `false`; decides the form of `body`: a string when `false`, a `Uint8Array` when `true`.

## max-size {#script-max-size}

```yaml
      max-size: 1048576
```

Type: integer (bytes); the cap on body the script can read, acting under `require-body: true`. Omitted or `0` means the profile's `limits.max-body-size`, a positive value caps at that value and no more than `limits.body-buffer`, and `-1` takes the full `limits.body-buffer`.

## timeout {#script-timeout}

```yaml
      timeout: 10
```

Type: number (seconds), decimals allowed; omitted meaning the script default timeout of `5` seconds; the per-run timeout including waiting before the run. HTTP scripts are capped at `60` seconds, larger values counting as `60`; for the scheduled script cap see [`cron` `timeout`](cron.md#cron-timeout).

## argument {#script-argument}

```yaml
      argument: "region=${args.region}"
```

Type: string, omitted meaning `undefined`; the argument passed to the script, read as `$argument`, with `${args.<name>}` first substituted per the [fill rules](arguments.md#args-fill); the example ends as `region=` plus the chosen `region` value.

## $done {#script-done}

The `$done` return forms of request and response scripts differ by phase: a request may modify the URL, request headers and request body, or answer directly or abort; a response may modify the status code, response headers, response body and trailers, or abort. See [`$done` return results](../../runtime-done.md#done-http-request). Under `require-body: false`, returning `body` aborts the script.
