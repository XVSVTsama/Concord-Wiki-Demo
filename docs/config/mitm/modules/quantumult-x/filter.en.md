# Filter rules {#filter}

```text
host-suffix, ads.example.com, reject
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### Full form {#full-form}

```text
<type>,<payload>,<policy>[,options…]
```

Spaces around each part do not count.

### Type and policy {#type-and-policy}

Types are case-insensitive with no default; the policy is required, with no default policy.

### Judging order {#judging-order}

```text
host-suffix, ads.example.com, reject
host-suffix, example.com, direct
```

Module rules go before the profile's rules, keeping their order in the snippet; a connection is judged in order, and the first matching rule decides the policy.

### Policy part {#policy-part}

The policy part's values are in the policy sections below; any other name is mapped as written, through `module-policy`, to an outbound name in the profile.

### Options part {#options-part}

The `force-cellular`, `multi-interface`, `multi-interface-balance`, and `via-interface` options are filtered out and not mapped to the configuration.

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
host-suffix, example.com, proxy, extended-matching
```

## `host` {#host}

```text
host, www.example.com, proxy
```

### Payload {#host-payload}

### When omitted {#host-omitted}

### `DOMAIN` matching {#host-matching}

Matches as Surge's `DOMAIN`; the target domain must equal the payload exactly; subdomains do not match.

### `extended-matching` {#host-extended-matching}

```text
host, www.example.com, proxy, extended-matching
```

## `host-suffix` {#host-suffix}

```text
host-suffix, example.com, reject
```

### Payload {#host-suffix-payload}

### When omitted {#host-suffix-omitted}

### `DOMAIN-SUFFIX` matching {#host-suffix-matching}

Matches as Surge's `DOMAIN-SUFFIX`; the target domain equals the payload or is a subdomain of it.

### Matching and not matching {#host-suffix-examples}

```text
example.com
ads.example.com
badexample.com
```

The example matches `example.com` and `ads.example.com`; it does not match `badexample.com`.

### `extended-matching` {#host-suffix-extended-matching}

## `host-keyword` {#host-keyword}

```text
host-keyword, ads, reject
```

### Payload {#host-keyword-payload}

The payload is a piece of text appearing in the domain.

### When omitted {#host-keyword-omitted}

### `DOMAIN-KEYWORD` matching {#host-keyword-matching}

Matches as Surge's `DOMAIN-KEYWORD`; the target domain contains the payload text; it need not sit on a label boundary.

### `extended-matching` {#host-keyword-extended-matching}

## `host-wildcard` {#host-wildcard}

```text
host-wildcard, *.example.com, proxy
```

### Payload {#host-wildcard-payload}

### `*` and `?` {#host-wildcard-chars}

`*` matches zero or more characters; `?` matches one character.

### When omitted {#host-wildcard-omitted}

### `DOMAIN-WILDCARD` matching {#host-wildcard-matching}

Matches as Surge's `DOMAIN-WILDCARD`; `*` can match across `.`.

### `extended-matching` {#host-wildcard-extended-matching}

## `ip-cidr` {#ip-cidr}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
ip-cidr, 203.0.113.10, direct
```

### Payload {#ip-cidr-payload}

The payload is an IPv4 CIDR, or a single IPv4 address; a single address counts as `/32`.

### Without `no-resolve` {#ip-cidr-omitted}

### `IP-CIDR` matching {#ip-cidr-matching}

Matches the target IP as Surge's `IP-CIDR`.

### `no-resolve` option {#ip-cidr-no-resolve}

## `ip6-cidr` {#ip6-cidr}

```text
ip6-cidr, 2001:db8::/32, direct
ip6-cidr, 2001:db8::1, direct
```

### Payload {#ip6-cidr-payload}

The payload is an IPv6 CIDR, or a single IPv6 address; a single address counts as `/128`.

### Without `no-resolve` {#ip6-cidr-omitted}

### `IP-CIDR6` matching {#ip6-cidr-matching}

Matches the target IPv6 address as Surge's `IP-CIDR6`.

### `no-resolve` option {#ip6-cidr-no-resolve}

## `geoip` {#geoip}

```text
geoip, CN, direct
```

### Payload {#geoip-payload}

The payload is a country code.

### Without `no-resolve` {#geoip-omitted}

### `GEOIP` matching {#geoip-matching}

Matches as Surge's `GEOIP`; the target IP's country equals the payload.

### `no-resolve` option {#geoip-no-resolve}

## `ip-asn` {#ip-asn}

```text
ip-asn, 13335, proxy
```

### Payload {#ip-asn-payload}

The payload is an ASN number.

### Without `no-resolve` {#ip-asn-omitted}

### `IP-ASN` matching {#ip-asn-matching}

Matches the target IP's ASN as Surge's `IP-ASN`; it is based on `ASN.mmdb`.

### While `ASN.mmdb` is not loaded {#ip-asn-not-loaded}

While that file is not yet loaded, the line does not match.

### `no-resolve` option {#ip-asn-no-resolve}

## `user-agent` {#user-agent}

```text
user-agent, *HttpDNS*, reject
```

### Payload {#user-agent-payload}

The payload is a User-Agent match string; matching is case-sensitive, and `*`/`?` wildcards work as in `host-wildcard`.

### `*` and `?` {#user-agent-chars}

### When omitted {#user-agent-omitted}

### `USER-AGENT` matching {#user-agent-matching}

Matches the HTTP request's `User-Agent` header as Surge's `USER-AGENT`.

### Place in the rule table {#user-agent-position}

## `no-resolve` {#no-resolve}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### Position {#no-resolve-position}

### When omitted {#no-resolve-omitted}

When omitted, the four types `ip-cidr`, `ip6-cidr`, `geoip`, and `ip-asn` resolve a domain target and judge by the resolved IP.

### A domain target {#no-resolve-domain}

With this option, a domain target is not resolved for this line; a target that is itself an IP is judged as usual.

### When an earlier rule resolved {#no-resolve-earlier}

If an earlier rule already triggered resolution, this line still judges by the result.

### Scope {#no-resolve-scope}

## `extended-matching` {#extended-matching}

```text
host-suffix, example.com, proxy, extended-matching
```

### Position {#extended-matching-position}

### When omitted {#extended-matching-omitted}

When omitted, the domain condition is judged by the target domain only.

### The four types {#extended-matching-types}

With this option, the domain condition of `host`, `host-suffix`, `host-keyword`, and `host-wildcard` also matches the names in the next section.

### Names matched {#extended-matching-names}

Besides the target domain, it matches the name used for dialing, the sniffed name (SNI needs sniffing on), and the request's `Host` header (when the MITM engine routes requests one by one); a match on any of them matches the line.

## Policies {#policy}

Policies such as `direct` and `reject` are case-insensitive and act as the policies of the same name in Surge's `[Rule]`; `proxy` has the same effect as `PROXY`.

### `proxy` {#proxy}

```text
ip-cidr, 203.0.113.0/24, proxy
```

### `direct` {#direct}

```text
host-suffix, example.com, direct
```

### `reject` {#reject}

```text
host-suffix, ads.example.com, reject
```

### `reject-drop` {#reject-drop}

```text
host-suffix, ads.example.com, reject-drop
```

### `reject-no-drop` {#reject-no-drop}

```text
host-suffix, ads.example.com, reject-no-drop
```

### `reject-tinygif` {#reject-tinygif}

```text
host-suffix, ads.example.com, reject-tinygif
```

### `reject-dict` {#reject-dict}

```text
host-suffix, ads.example.com, reject-dict
```

### `reject-array` {#reject-array}

```text
host-suffix, ads.example.com, reject-array
```

### `reject-200` {#reject-200}

```text
host-suffix, ads.example.com, reject-200
```
