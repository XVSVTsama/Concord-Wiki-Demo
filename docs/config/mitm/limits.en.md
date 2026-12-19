---
description: "Concord MITM: limits."
---

# limits {#limits}

```{.yaml linenums="1"}
mitm:
  limits:
    script-concurrency: 4
    max-body-size: 10485760
    max-sessions: 0
```

A mapping, empty by default; its fields are MITM resource limits. The defaults are the same on all platforms.

### Positive values {#limits-positive}

Positive fields override the defaults.

### Zero or negative values {#limits-non-positive}

Zero or negative values keep the defaults.

### Fixed script limits {#limits-script-fixed}

#### $persistentStore {#limits-persistent-store}

```javascript
$persistentStore.write(value, key)
```

Total limit 8 MiB. Single-value limit 4 MiB.

#### console.log {#limits-console-log}

```javascript
console.log(message)
```

At most 200 lines are kept for manual runs.

#### $httpClient {#limits-http-client}

```javascript
$httpClient.get(url, callback)
```

At most 20 redirects are followed. `timeout` defaults to 5 seconds; below 300 it is in seconds, at 300 and above in milliseconds.

### script-concurrency {#script-concurrency}

```yaml
script-concurrency: 4
```

Upper limit of scripts running at once, counted across HTTP, task, and hook scripts. Default `4`.

### max-body-size {#max-body-size}

```yaml
max-body-size: 10485760
```

Body processing limit (bytes). Default `10 MiB`.

### body-buffer {#body-buffer}

```yaml
body-buffer: 83886080
```

The combined buffering limit for request and response bodies. A positive value below `max-body-size` is clamped to `max-body-size`. Default `80 MiB`. A body a script returns and the message goes on with (including a direct answer) also counts against this buffer until sent; when there is no room the run counts as failed, the message goes on as it came, and a request the script was to answer directly goes to the upstream server instead.

#### body-buffer unset {#body-buffer-unset}

The limit is `2 × script-concurrency × max-body-size`. It is also at least `max-body-size`.

### script-memory {#script-memory}

```yaml
script-memory: 503316480
```

The total script memory limit. Default `480 MiB`. The configured value must be at least `script-concurrency`; otherwise the configuration is refused.

#### Per concurrent script {#script-memory-per-script}

Each concurrent script's limit is the total divided by `script-concurrency`.

#### script-memory unset {#script-memory-unset}

The limit is `12 × script-concurrency × max-body-size`.

### capture-entries {#capture-entries}

```yaml
capture-entries: 2000
```

Upper limit of retained HTTP capture records. Default `2000`.

### capture-bytes {#capture-bytes}

```yaml
capture-bytes: 67108864
```

Upper limit of captured body bytes. Default `64 MiB`.

### certificate-cache {#certificate-cache}

```yaml
certificate-cache: 1024
```

Upper limit of cached leaf certificates. Default `1024`.

### max-sessions {#max-sessions}

```yaml
max-sessions: 0
```

Upper limit of concurrent decrypted TLS sessions. Default `0` (unlimited).
