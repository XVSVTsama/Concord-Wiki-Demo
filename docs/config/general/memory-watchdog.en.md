# Memory Watchdog

## memory-watchdog {#_10}

Process-wide memory watchdog; disabled by default.

The watchdog is enabled when any of the following holds: `memory-watchdog: true`, `memory-report-only: true`, `memory-limit > 0`, or `memory-safety-margin > 0`.

```{.yaml linenums="1"}
memory-watchdog: false
# Whether to enable the watchdog; default false
memory-limit: 0
# Fixed memory limit, in bytes; default 0 (no fixed limit)
memory-safety-margin: 0
# Safety margin, in bytes; default 0
memory-report-only: false
# Report-only mode; default false
```


### memory-limit

When `memory-limit` is positive, it runs in fixed-limit mode; otherwise it runs in system-available-memory mode, reading available memory from sources such as cgroup or `/proc/meminfo` on Linux/Android and `GlobalMemoryStatusEx` on Windows.

If the available-memory value cannot be read (for example, on macOS desktop without a limit set, or when reading fails), the watchdog stays off and logs a warning when the configuration is applied.

### memory-report-only

When set to `true`, it still publishes memory pressure and performs lossless buffer-pool and allocator release; only the steps of closing connections and resetting sessions and DNS are skipped.

### Priority

The precedence of effective values is: explicit values supplied by the host in the `options` of RPC `config.apply`/`config.patch` > `concord run` startup arguments > configuration file.

For numeric fields, only values greater than 0 override lower layers, and for boolean fields only `true` counts as enabled; `0` and `false` do not override lower-layer values. Fields omitted in RPC `options` keep the current host override, while passing `0` or `false` clears the corresponding host override and falls back to startup arguments or the configuration file.

When the configuration file is reloaded via SIGHUP or the control API's `PUT /configs`, both host overrides and startup-argument overrides are preserved.
