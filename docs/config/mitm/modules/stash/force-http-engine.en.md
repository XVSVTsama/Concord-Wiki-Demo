# force-http-engine {#http-force-http-engine}

`force-http-engine` is parsed into the separate `force-http-hostname` list in the module view, for the host to decide whether to apply; the core does not apply it directly at runtime. Each item is a host and may carry a port, supporting `*` and `?` wildcards; when omitted no host is added:

```yaml
http:
  force-http-engine:
    - "plain.example.net"
    - "*:4480"
```

List entries mean the host requests matching plaintext HTTP to be handled by the HTTP engine (TLS is not decrypted); the core only parses and presents the list.
