# Resolution flow

## Example configuration

```{.yaml linenums="1"}
dns:
  enable: true
  enhanced-mode: fake-ip
  nameserver:
    - https://doh.pub/dns-query
  fallback:
    - https://8.8.8.8/dns-query
  direct-nameserver:
    - system
  proxy-server-nameserver:
    - https://doh.pub/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://doh.pub/dns-query
      - https://dns.alidns.com/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN
    geosite:
      - gfw
    ipcidr:
      - 240.0.0.0/4
    domain:
      - '+.google.com'
      - '+.facebook.com'
      - '+.youtube.com'
```

## Query sources

When `dns.enable: true` and `dns.listen` is non-empty, the kernel listens on that address and receives DNS queries.

When TUN is running, queries whose destination address matches `tun.dns-hijack` enter the same processing chain.

Queries sent by `dns`-type outbounds also enter the same processing chain.

When `dns.enable: false`, nothing is listened on; TUN hijacking and `dns` outbounds still answer, but only system DNS and `hosts` are used, with fake-ip, redir-host, `nameserver-policy`, and `fallback` not enabled.

`enhanced-mode` defaults to `redir-host` and takes effect only when `dns.enable: true`.

## Internal domain resolution

Direct outbounds use `direct-nameserver` when resolving target domain names, and proxy nodes use `proxy-server-nameserver` when resolving their own domain names.

When the corresponding dedicated list is not configured, the main resolution group is used, processed in the order `nameserver-policy`, `nameserver`, `fallback`.

The `proxy-server-nameserver` group can be used with `proxy-server-nameserver-policy` and does not use `fallback`.

The `direct-nameserver` group does not use `fallback`; when `direct-nameserver-follow-policy: true`, it shares `nameserver-policy` rules.

Internal resolution queries `hosts` first, but does not allocate fake-ip or record the IP-to-domain mapping; the `use-hosts` switch does not affect `hosts` queries during internal resolution.

## Flow

```mermaid
flowchart TD
  Query[DNS query]
  Hosts{use-hosts and IN-class A/AAAA/CNAME query matches hosts}
  HostAnswer[Answer with hosts result]
  Fake{fake-ip mode and not filtered by fake-ip-filter}
  FakeAnswer[Allocate a fake-ip answer]
  Cache{Cache hit}
  Policy{Matches nameserver-policy}
  PolicyNS[Query with policy servers]
  FallbackDomain{fallback configured and IN-class A/AAAA/CNAME domain matches<br/>fallback-filter geosite/domain}
  FallbackOnly[Query with fallback only]
  Main[Query with nameserver]
  Check{nameserver fails, returns no IP, or any IP triggers<br/>fallback-filter geoip/ipcidr}
  Fallback[Use fallback result]
  Answer[Return resolution result]

  Query --> Hosts
  Hosts -- yes --> HostAnswer
  Hosts -- no --> Fake
  Fake -- yes --> FakeAnswer
  Fake -- no --> Cache
  Cache -- yes --> Answer
  Cache -- no --> Policy
  Policy -- yes --> PolicyNS --> Answer
  Policy -- no --> FallbackDomain
  FallbackDomain -- yes --> FallbackOnly --> Answer
  FallbackDomain -- no --> Main
  Main --> Check
  Check -- yes --> Fallback --> Answer
  Check -- no --> Answer
```

### hosts

`use-hosts` defaults to `true` and controls only the `hosts` stage in the DNS query chain.

When an A/AAAA query encounters an alias, it follows the alias chain within the `hosts` table; if the end of the chain is an IP, that IP is used directly as the answer, without a CNAME attached.

If the final target of the alias chain is not in the table, the final target is queried instead, and the answer includes a CNAME from the original name to the final target, without continuing to query `hosts`.

CNAME queries match only alias entries and return only the CNAME record, without querying the target address.

When an A/AAAA query matches an entry but the address family does not match, an empty answer is returned without continuing to query upstream.

When internal resolution encounters an alias pointing outside the table, it keeps querying by the original name and does not query the alias target instead.

### fake-ip

A/AAAA queries allocate a fake-ip from the corresponding address pool and answer with it; when there is no corresponding address pool or allocation fails, an empty answer is returned.

SVCB/HTTPS queries directly return an empty answer and are not forwarded upstream.

Other record types continue with real upstream queries.

Domains filtered by `fake-ip-filter` undergo real queries; all IP hints are stripped from their SVCB/HTTPS answers.

### redir-host

Both `redir-host` mode and fake-ip mode record the IP-to-domain correspondence when performing real queries.

The mapping records only global unicast IPs; IPs answered directly by `hosts` are not subject to this restriction.

### normal

`normal` mode does not record the IP-to-domain correspondence.

### ipv6

Of the two related switches, top-level `ipv6` defaults to `true`, while `dns.ipv6` defaults to `false`.

In the DNS query chain, if either one is `false`, upstream AAAA queries return an empty answer; `hosts` matches are still answered according to `hosts` content, and IPv6 hints are stripped from SVCB/HTTPS answers.

Internal resolution is affected only by the top-level `ipv6`.

### nameserver

Servers in the same resolution group are queried concurrently, and the first usable result obtained is used; errors, SERVFAIL, and REFUSED do not count as usable results, while NXDOMAIN and empty answers do.

Results of all types are cached according to TTL, except TXT queries for `_acme-challenge`; the cache TTL is the minimum across the answer sections, and a TTL of 0 is not cached.

Each resolution group has its own cache; expired entries are answered with TTL 1 while a refresh is started in the background.

### fallback

`fallback` participates only in IN-class A/AAAA/CNAME queries; when a query matches `nameserver-policy`, only the policy-specified servers are asked.

When the domain matches `geosite` or `domain` in `fallback-filter`, only `fallback` is queried.

Otherwise `nameserver` is queried first: the result is kept if it is non-empty and no IP triggers the filter conditions; when the query fails, returns no IP, or any IP triggers the filter, the `fallback` result is used instead; if `fallback` also fails, the whole query fails.

With `geoip-code: CN`, addresses outside CN trigger the filter, as do addresses with no country record in the database; LAN addresses do not trigger it; matching `ipcidr` likewise triggers the filter.

`fallback-lazy-query` defaults to `false`, with `nameserver` and `fallback` queried concurrently and chosen between after evaluation; when set to `true`, `fallback` is queried only when needed.

### default-nameserver

The domain names of the upstream servers in each resolution group are resolved by `default-nameserver`; its entries must be pure IPs or `system`.
