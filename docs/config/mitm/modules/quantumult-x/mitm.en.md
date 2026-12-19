# MITM keys {#mitm-keys}

### Key form {#key-form}

```text
hostname = *.example.com
```

Key names are case-insensitive.

### Bare lines or the `[mitm]` section {#bare-or-mitm}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

`hostname`, `skip_validating_cert`, and `skip_src_ip` sit as bare lines or in the `[mitm]` section.

### Inside the `[mitm]` section {#in-mitm-section}

### An omitted key {#omitted-key}

A key that is omitted leaves the corresponding profile setting unchanged.

## `hostname` {#hostname}

```text
hostname = *.example.com, api.example.org, -ads.example.com
hostname = api.example.org:8443
```

### Host list {#hostname-list}

Entry syntax is as in the profile's [`hostname`](../../hostname.md#hostname).

### `*` and `?` wildcards {#hostname-wildcard}

```text
hostname = *.example.com
hostname = api?.example.org
```

### `-` prefix {#hostname-exclude}

```text
hostname = *.example.com, -ads.example.com
```

A `-` prefix excludes the entry.

### `api.example.org:8443` {#hostname-port}

```text
hostname = api.example.org:8443
```

Only port 8443 of `api.example.org` is decrypted.

### Default {#hostname-default}

The default is empty; the snippet adds no hosts to decrypt.

### `mitm.hostname` {#hostname-target}

The entries land in `mitm.hostname` and merge with the profile's own entries; HTTPS hosts written here are decrypted.

### Merge-position marks {#hostname-marks}

A `%INSERT%` or `%APPEND%` mark at the start of the value decides where the entries sit in the merged list; see the two sections below.

### Several lines {#hostname-accumulate}

Entries from several `hostname` lines accumulate in line order.

### Exempt host range {#hostname-verify-range}

This key's entries are also the host range that `skip_validating_cert` and `skip-server-cert-verify` exempt from verification.

### `%INSERT%` {#insert}

```text
hostname = %INSERT% *.example.com
```

`%INSERT%` entries sit after the profile's `hostname` and before other modules' appended lines.

### `%APPEND%` {#append}

```text
hostname = %APPEND% *.example.com
```

`%APPEND%` or unmarked entries sit after the profile's `hostname` and all `%INSERT%` lines.

## `skip_validating_cert` {#skip-validating-cert}

```text
skip_validating_cert = true
```

### `true` {#skip-validating-cert-true}

For `skip_validating_cert`, `true` is case-insensitive and exempts from verification; any other value does not.

### Default {#skip-validating-cert-default}

Verification stays on by default; upstream server certificates are verified as the profile's settings say.

### Exempt hosts {#skip-validating-cert-hosts}

With `true`, the hosts matched by this snippet's `hostname` entries other than exclusion entries and all-`*` entries land in `mitm.skip-server-cert-verify-hostname`; those hosts' upstream server certificates are not verified.

### An all-`*` entry {#skip-validating-cert-star}

A `*` entry by itself produces no exempt hosts.

### The same switch as `skip-server-cert-verify` {#skip-validating-cert-switch}

This is the same switch as `skip-server-cert-verify`; `true` in either key exempts, and another value in the other key does not cancel it.

## `skip_src_ip` {#skip-src-ip}

```text
skip_src_ip = 192.168.1.10, 192.168.1.11
```

### IP list {#skip-src-ip-list}

Empty entries do not count.

### Default {#skip-src-ip-default}

The default is empty; no source is excluded by this key.

### `mitm.client-source-address` {#skip-src-ip-target}

Each listed address lands in `mitm.client-source-address` as a `-` exclusion entry; it merges with the `client-source-address` key's entries in line order.

### Listed sources {#skip-src-ip-sources}

Clients from a listed address are not decrypted; other sources are judged as under `client-source-address`.

## `hostname-disabled` {#hostname-disabled}

```text
[mitm]
hostname-disabled = ads.example.com
```

### Host list {#hostname-disabled-list}

Entry syntax is as in `hostname`.

### Default {#hostname-disabled-default}

The default is empty; no entry is disabled.

### `mitm.hostname-disabled` {#hostname-disabled-target}

The entries land in `mitm.hostname-disabled`, after the profile's corresponding list; a leading `%APPEND%` or `%INSERT%` mark does not change their position.

### An identical entry {#hostname-disabled-identical}

```text
hostname = ads.example.com
hostname-disabled = ads.example.com
```

In the merged `hostname`, an entry identical to one here no longer takes effect; identical includes the `-` exclusion mark and the port.

### A merely covered entry {#hostname-disabled-covered}

A `hostname` entry that is only covered by an entry here but written differently still takes effect.

### Several lines {#hostname-disabled-accumulate}

Entries from several lines of this key accumulate in line order.

## `h2` {#h2}

```text
[mitm]
h2 = true
```

### `true` {#h2-true}

`true` is case-insensitive and turns it on; any other value does not.

### Default {#h2-default}

The snippet does not turn it on by default; `mitm.h2` keeps the profile's setting.

### `mitm.h2` {#h2-target}

With `true` it lands in `mitm.h2`, and HTTP/2 is offered to clients; HTTP/2 is always offered to servers.

### Not turning off the profile's `h2` {#h2-no-off}

This key only decides whether the snippet turns it on; it does not turn off an `h2` the profile already has on.

## `skip-server-cert-verify` {#skip-server-cert-verify}

```text
[mitm]
skip-server-cert-verify = true
```

### `true` {#skip-server-cert-verify-true}

For `skip-server-cert-verify`, `true` is case-insensitive and exempts from verification; any other value does not.

### Default {#skip-server-cert-verify-default}

### Exempt hosts {#skip-server-cert-verify-hosts}

### The same switch as `skip_validating_cert` {#skip-server-cert-verify-switch}

The same effect and the same switch as `skip_validating_cert`; `true` in either of the two keys exempts; another value in the other does not cancel it.

## `client-source-address` {#client-source-address}

```text
[mitm]
client-source-address = 192.168.1.0/24, -192.168.1.10
```

### Source list {#client-source-address-list}

The value is a comma-separated list of source addresses or CIDRs; a `-` prefix excludes.

### Default {#client-source-address-default}

The default is empty; clients from all sources can be decrypted.

### `mitm.client-source-address` {#client-source-address-target}

The entries land in `mitm.client-source-address`, after the profile's corresponding list; a leading `%APPEND%` or `%INSERT%` mark does not change their position.

### An empty-value line {#client-source-address-empty}

An empty-value line adds no entries.

### A non-empty list {#client-source-address-nonempty}

When the list is non-empty, only clients from a matched source are decrypted; sources matched by a `-` entry are not.

### Merging with `skip_src_ip` {#client-source-address-merge}
