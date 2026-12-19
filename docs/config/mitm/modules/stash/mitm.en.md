# mitm {#http-mitm}

One host to decrypt per item, `*` wildcards allowed, port 443 when none is written; omitted, no host is added to the decryption list:

```yaml
http:
  mitm:
    - "*.example.com"
    - "api.example.org:8443"
    - "-ads.example.com"
```

Entries join the profile's MITM `hostname` list; matching HTTPS is decrypted into the HTTP engine, where rewrites, `mock` and `script` apply to its requests and responses, while plain HTTP does not depend on this list.

## `*.example.com:*` {#mitm-host-all-ports}

A `*` port means all ports; a specific port decrypts only that port.

## `-ads.example.com` {#mitm-host-exclusion}

The `-` prefix marks an exclusion entry; that host is not decrypted.
