# Hosts {#hosts-page}

`hosts` is a top-level domain mapping, mapping domains to IP addresses or another domain. Wildcard domains are supported: `*` matches only one domain label, `*.example.com` matches only one level of subdomain, and `+.example.com` matches `example.com` itself and subdomains at any depth. Exact domains take priority over wildcard domains:

```yaml
hosts:
  api.example.com: 203.0.113.10
  cdn.example.com:
    - 203.0.113.11
    - 203.0.113.12
  internal.example.com: server:1.1.1.1
```

## hosts {#hosts}

The value is an IP, an alias domain, `lan`, or a list of these; `lan` means using LAN addresses. List order is the target order, and when one domain maps to several IPs, Stash randomly selects one for a connection. A domain alias is equivalent to a CNAME and is converted to an IP during resolution.

### `server:1.1.1.1` {#hosts-server}

```yaml
hosts:
  internal.example.com: server:1.1.1.1
```

The `nameserver-policy` for that domain, with server syntax as in `dns`; `server:` is written only as a single value and cannot be mixed with a target list.

### `script:clean` {#hosts-script}

```yaml
hosts:
  internal.example.com: script:clean
```

Resolved by the declared `dns` script named after `script:`; likewise written only as a single value. When the script name is not declared, that entry is rejected and removed from the final Hosts configuration.
