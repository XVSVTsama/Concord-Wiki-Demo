# hosts

```{.yaml linenums="1"}
hosts:
  '*.example.com': 127.0.0.1
  'alpha.example.com': '::1'
  test.com: [1.1.1.1, 2.2.2.2]
  baidu.com: google.com
  router.lan: lan
```

Keys support domain wildcard syntax: `*.example.com` matches one level of subdomain, `+.example.com` matches the domain itself and all subdomains, a full domain matches only itself, and `*` can also appear in the middle, for example `test.*.example.com`.

!!! note
    A full domain takes priority over wildcard forms, for example `foo.example.com` takes priority over `*.example.com`, which in turn takes priority over `+.example.com`.

Values can be a string or an array and support the following forms:

- A single IP, or an array of multiple IPs (which may include both IPv4 and IPv6).
- A single domain: an alias; the target domain must contain at least one dot; resolution continues by following to the target domain, and aliases must not form a cycle. An entry mapping to itself is skipped with a notice, and the domain still undergoes normal DNS resolution.
- `lan`: uses all non-loopback, non-link-local interface addresses of the local machine.
- `script:<name>`: answered by the `dns` script of the same name; if the configuration does not contain this script, the entry is ignored with a warning.

`localhost` points to `127.0.0.1` by default and can be overridden by writing an entry with the same name.

Whether the `hosts` here are used in DNS answers is controlled by [`dns.use-hosts`](./index.md#use-hosts), and whether the system hosts file is read is controlled by [`dns.use-system-hosts`](./index.md#use-system-hosts).
