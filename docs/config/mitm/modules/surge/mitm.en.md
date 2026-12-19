# HTTPS decryption {#mitm}

`[MITM]` enables HTTPS decryption for specified hosts so that URL, header and body rewrites and HTTP scripts can process HTTPS. The client must trust the CA certificate issued by Surge before use.

```text
[MITM]
hostname = -*.apple.com, -*.icloud.com, *
h2 = true
skip-server-cert-verify = true
```

## `hostname` {#hostname}

The host list decides the decryption scope; the default port is 443. It supports `*`, `?` and `-` exclusions, matched in list order, so exclusions should be placed before broad rules. To name another port write `example.com:8443`; use `:0` to match all ports. `hostname` merges with the configuration's `mitm.hostname`: configuration entries come first, this module's `%INSERT%` entries follow in module and line order, and the remaining entries (including unmarked and `%APPEND%`) are appended.

```text
hostname = -*.apple.com, -*.icloud.com, *
hostname = api.example.com:8443
```

## `hostname-disabled` {#hostname-disabled}

Removes entries identical to these (including the `-` marker and port) from the final `hostname` list, useful for temporarily disabling a host.

## `skip-server-cert-verify` {#skip-server-cert-verify}

When set to `true`, writes the non-excluded hosts of this module's `hostname` that are not a bare `*` into `mitm.skip-server-cert-verify-hostname`, skipping upstream certificate verification only for those hosts; the configuration's own `mitm.skip-server-cert-verify` is not modified. When `hostname` contains a bare `*`, a SkipVerifyAll warning is recorded; `*` itself does not skip verification and the remaining concrete hosts are handled as above; verification is not skipped for all servers. Clients still receive the certificate issued by the host CA.

## `h2` {#h2}

When set to `true`, MITM connections use HTTP/2.

## `client-source-address` {#client-source-address}

Restricts MITM to clients from the specified source addresses; supports single IPs, CIDRs and `-` exclusions. When unset, MITM is enabled for all clients.

```text
client-source-address = -192.168.1.2, 0.0.0.0/0
```

A module cannot provide a CA certificate through `ca-p12`, `ca-passphrase` or `ca-keystore-name`; these keys are ignored and recorded as host-managed CA. Applications that pin certificates may reject the MITM certificate.
