# IP Rewrite {#ip-rewrite}

Each line of `[IP Rewrite]` becomes an ordinary module rule: an `IP-CIDR`/`IP-CIDR6` target with `REJECT` (`reject`) or `REJECT-DROP` (`drop`), with `no-resolve`. These rules sit with the other module rules before the configuration's own rules and match in written order; they are not an independent IP-layer pre-hook and do not distinguish VIF traffic from proxy-server traffic.

```text
[IP Rewrite]
203.0.113.0/24 = reject
2001:db8::/32 = drop
```

When the prefix length is omitted, the address counts as a single host; the `reflect` action is ignored.

## `reject` {#reject}

Converted to a `REJECT` rule.

## `drop` {#drop}

Converted to a `REJECT-DROP` rule.
