# Rule sets {#ruleset}

`RULE-SET` binds a group of rules to the same policy. The payload may be a URL, the built-in `LAN`/`SYSTEM` sets, a `[Ruleset <name>]` inline section or a module `attachments` file; inline rule sets with the same name merge into one set across modules.

```text
[Ruleset Streaming]
DOMAIN-SUFFIX,netflix.com
DOMAIN-SUFFIX,netflix.net
IP-CIDR,203.0.113.0/24,no-resolve

[Rule]
RULE-SET,Streaming,StreamingProxy
RULE-SET,https://example.com/streaming.list,Proxy
RULE-SET,LAN,DIRECT
```

## Source order {#sources}

A rule-set payload is resolved in this order: URL; built-in `SYSTEM` or `LAN`; `[Ruleset <name>]` inline sections; module attachments.

## Rule set files {#file}

An external file holds one policy-less rule per line and allows comments and per-line options:

```text
# comment
DOMAIN-SUFFIX,example.com
IP-CIDR,203.0.113.0/24,no-resolve
IP-ASN,13335
```

`FINAL` and `MATCH` cannot appear in rule set files. Invalid lines are skipped and a warning is recorded.

## Options {#options}

- `no-resolve`: prevents rules in the set from triggering DNS resolution.
- `update-interval=<seconds>`: sets the URL re-download interval; the key is case-sensitive; when omitted, negative or 0 it is treated as 0 and automatic updates are disabled.
- `extended-matching` is accepted but has no effect on rule sets (domain rules inside the set do not check SNI or Host because of it).

```text
RULE-SET,https://example.com/social.list,Proxy,no-resolve,update-interval=43200
```

Inline rule sets use the same rule syntax as `[Rule]`, but each line omits the policy.
