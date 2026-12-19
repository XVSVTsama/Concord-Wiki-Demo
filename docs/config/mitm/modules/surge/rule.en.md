# Rules {#rule}

Lines in `[Rule]` come before the configuration's own rules and match from top to bottom; the first matching rule decides the policy, and when none match matching continues with the configuration's own rules. `FINAL`, `MATCH` and device-specific rules are refused; module rules cannot use them as a default policy.

```text
[Rule]
DOMAIN-SUFFIX,example.com,Proxy
DOMAIN-KEYWORD,ads,REJECT
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
RULE-SET,https://example.com/list.txt,Proxy
```

Each line is usually `type,payload,policy`; when the payload contains commas, quote it. When the policy column is omitted it defaults to `DIRECT`. Type and option names are case-insensitive; the policy may be a proxy, a proxy group, `DIRECT` or a REJECT family name. Options may follow the policy. Comments may use `#`, `;` or `//`.

## Common types {#types}

| Type | Matches |
| --- | --- |
| `DOMAIN` | Exact hostname |
| `DOMAIN-SUFFIX` | Hostname and its subdomains |
| `DOMAIN-KEYWORD` | Hostname containing the given string |
| `DOMAIN-WILDCARD` | Hostname matched by a wildcard pattern |
| `DOMAIN-REGEX` | Domain regular expression |
| `IP-CIDR` / `IP-CIDR6` | IPv4 / IPv6 address range |
| `GEOIP` | Country or region of the target IP |
| `IP-ASN` | ASN to which the target IP belongs |
| `GEOSITE` | Geosite set |
| `USER-AGENT` | HTTP User-Agent |
| `URL-REGEX` | Request URL regular expression |
| `DEST-PORT` / `SRC-PORT` | Destination / source port |
| `SRC-IP` | Client source address |
| `IN-PORT` | Port on which the request entered Surge |
| `PROTOCOL` | Connection protocol |
| `NETWORK` | Connection network type |
| `PROCESS-NAME` / `PROCESS-PATH` | Source process name / path |
| `SCRIPT` | Result of a `rule` script |
| `RULE-SET` | Rule set |
| `AND` / `OR` / `NOT` | Logical combination |

## Common options {#options}

- `no-resolve`: IP, GeoIP, ASN or rule-set matches do not trigger DNS resolution.
- `extended-matching`: for `DOMAIN`, `DOMAIN-SUFFIX`, `DOMAIN-KEYWORD` and `DOMAIN-WILDCARD`, also matches the dialed name, the sniffed name and the Host of MITM requests; when not sniffed, SNI is not included; it is not applied to `RULE-SET`, `URL-REGEX` or `DOMAIN-SET`.
- `requires-resolve`: resolves the address before running `SCRIPT` rules.
- `update-interval=<seconds>`: sets the update interval of URL rule sets or domain sets; the key is case-sensitive; when omitted, negative or 0 it is treated as 0 and automatic updates are disabled.
- `pre-matching`: accepted but currently has no effect.

```text
DOMAIN-SUFFIX,example.com,Proxy,extended-matching
RULE-SET,https://example.com/list.txt,REJECT,update-interval=43200
```

IP-type rules may trigger one DNS resolution when the target is a domain; use `no-resolve` when resolution should be avoided.
