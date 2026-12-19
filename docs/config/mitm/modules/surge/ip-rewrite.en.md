# IP Rewrite {#ip-rewrite-page}

## `[IP Rewrite]` {#ip-rewrite}

```text
[IP Rewrite]
10.0.0.0/8 = reject
192.168.1.10 = drop
```

The prefix length may be omitted, a single address counting as a host route, and the action is case-insensitive; lines come before the configuration's own rules as module rules together with `[Rule]` lines, and omitting this section means no such rules.

## reject {#ip-rewrite-reject}

```text
[IP Rewrite]
10.0.0.0/8 = reject
10.1.0.0/8 = REJECT
```

Reject, corresponding to the `REJECT` policy.

## drop {#ip-rewrite-drop}

```text
[IP Rewrite]
192.168.1.10 = drop
```

Silently drop, corresponding to the `REJECT-DROP` policy.
