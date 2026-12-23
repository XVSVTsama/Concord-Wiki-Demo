# 解析流程

## 示例配置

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

## 流程

!!! note ""
    此部分仅说明 DNS 模块的处理过程。

```mermaid
flowchart TD
  Rule[匹配规则]
  Domain[命中域名规则]
  NeedIP[需要目标 IP]
  Resolve[解析域名]
  Policy[命中 nameserver-policy]
  FallbackGate[IN A/AAAA/CNAME<br/>且配置了 fallback]
  FallbackDomain[域名命中 fallback-filter<br/>的 geosite/domain]
  FallbackOnly[只使用 fallback 查询]
  Concurrent[使用 nameserver 与 fallback 查询]
  Filter[按 fallback-filter 取舍]
  NameServer[使用 nameserver 查询]
  GetIP[查询得到 IP]
  DirectNS[使用 direct-nameserver 解析]
  ProxyServer[解析代理服务器域名]
  Proxy[发送域名给代理]
  Direct[使用 IP 直接连接]

  Rule --> Domain
  Rule --> NeedIP
  NeedIP --> Resolve
  Domain -- 直连，未配置 direct-nameserver --> Resolve
  Domain -- 直连，配置了 direct-nameserver --> DirectNS
  Domain -- 目标为代理 --> ProxyServer
  Resolve -- 配置了 nameserver-policy --> Policy
  Policy -- 命中 --> GetIP
  Policy -- 未匹配到 --> FallbackGate
  Resolve -- 未配置 nameserver-policy --> FallbackGate
  FallbackGate -- 否 --> NameServer
  NameServer --> GetIP
  FallbackGate -- 是 --> FallbackDomain
  FallbackDomain -- 是 --> FallbackOnly
  FallbackOnly --> GetIP
  FallbackDomain -- 否 --> Concurrent
  Concurrent --> Filter
  Filter --> GetIP
  GetIP -- 直连，配置了 direct-nameserver --> DirectNS
  GetIP -- 直连，未配置 direct-nameserver --> Direct
  GetIP -- 目标为代理 --> ProxyServer
  DirectNS --> Direct
  ProxyServer -- proxy-server-nameserver / 主解析组 --> Proxy
```
