# mitm {#http-mitm}

After MitM is enabled, matching HTTPS requests are decrypted with the configured CA certificate and then handed to the HTTP engine. Each item is one host, supporting wildcards and a port; when the port is omitted it matches only 443:

```yaml
http:
  mitm:
    - "-ads.example.com"
    - "*.example.com"
    - "api.example.org:8443"
```

Entries merge into the configuration's MITM `hostname` list and the first matching entry in list order is taken; when a broad entry is placed before an exclusion the later exclusion does not take effect. Matching HTTPS traffic is decrypted into the HTTP engine, where rewrites, `mock` and `script` apply to its requests and responses; plain HTTP does not depend on this list.

## `*.example.com:*` {#mitm-host-all-ports}

A port written as `*` means all ports; a specific port decrypts only that port.

## `-ads.example.com` {#mitm-host-exclusion}

A `-` prefix on the host name marks exclusion; entries take the first match in list order, and exclusions must be placed before broad rules or they are matched by the broad rule first. A port written as `*` or `0` means all ports; an omitted port matches only 443.
