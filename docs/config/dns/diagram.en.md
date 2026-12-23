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

rules:
- DOMAIN-SUFFIX,google.com,PROXY
- GEOIP,CN,DIRECT
- MATCH,PROXY
```

## Flow

!!! note ""
    This section describes only how the DNS module works.

```mermaid
flowchart TD
  Rule[Match rules]
  Domain[Domain rule matched]
  NeedIP[Needs destination IP]
  Resolve[Resolve domain]
  Policy[Matches nameserver-policy]
  FallbackGate[IN A/AAAA/CNAME<br/>and fallback set]
  FallbackDomain[Domain matches fallback-filter<br/>geosite/domain]
  FallbackOnly[Query fallback only]
  Concurrent[Query nameservers and fallback]
  Filter[Decide by fallback-filter]
  NameServer[Query nameservers]
  GetIP[Obtain IP]
  DirectNS[Resolve with direct-nameserver]
  ProxyServer[Resolve proxy server domain]
  Proxy[Send domain to proxy]
  Direct[Connect directly using IP]

  Rule --> Domain
  Rule --> NeedIP
  NeedIP --> Resolve
  Domain -- Direct, direct-nameserver unset --> Resolve
  Domain -- Direct, direct-nameserver set --> DirectNS
  Domain -- Proxy target --> ProxyServer
  Resolve -- nameserver-policy set --> Policy
  Policy -- Matched --> GetIP
  Policy -- No match --> FallbackGate
  Resolve -- nameserver-policy unset --> FallbackGate
  FallbackGate -- No --> NameServer
  NameServer --> GetIP
  FallbackGate -- Yes --> FallbackDomain
  FallbackDomain -- Yes --> FallbackOnly
  FallbackOnly --> GetIP
  FallbackDomain -- No --> Concurrent
  Concurrent --> Filter
  Filter --> GetIP
  GetIP -- Direct, direct-nameserver set --> DirectNS
  GetIP -- Direct, direct-nameserver unset --> Direct
  GetIP -- Proxy target --> ProxyServer
  DirectNS --> Direct
  ProxyServer -- proxy-server-nameserver / main groups --> Proxy
```
