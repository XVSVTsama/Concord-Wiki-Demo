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
```

## 查询来源

当 `dns.enable: true` 且 `dns.listen` 非空时，内核会监听该地址并接收 DNS 查询。

TUN 运行时，目标地址命中 `tun.dns-hijack` 的查询会进入同一条处理链。

`dns` 类型出站发出的查询也会进入同一条处理链。

`dns.enable: false` 时不监听；TUN 劫持与 `dns` 出站依然会应答，但只使用系统 DNS 与 `hosts`，不启用 fake-ip、redir-host、`nameserver-policy` 与 `fallback`。

`enhanced-mode` 默认为 `redir-host`，并且只在 `dns.enable: true` 时生效。

## 内部域名解析

直连出口解析目标域名时使用 `direct-nameserver`，代理节点解析自身域名时使用 `proxy-server-nameserver`。

未配置对应专用列表时，使用主解析组：按 `nameserver-policy`、`nameserver`、`fallback` 的顺序处理。

`proxy-server-nameserver` 组可以配合 `proxy-server-nameserver-policy`，不使用 `fallback`。

`direct-nameserver` 组不使用 `fallback`；当 `direct-nameserver-follow-policy: true` 时，会共享 `nameserver-policy` 规则。

内部解析会先查询 `hosts`，但不分配 fake-ip，也不记录 IP 与域名的映射；`use-hosts` 开关不会影响内部解析对 `hosts` 的查询。

## 流程

```mermaid
flowchart TD
  Query[DNS 查询]
  Hosts{use-hosts 且 IN 类 A/AAAA/CNAME 查询命中 hosts}
  HostAnswer[以 hosts 结果应答]
  Fake{fake-ip 模式且未被 fake-ip-filter 过滤}
  FakeAnswer[分配 fake-ip 应答]
  Cache{缓存命中}
  Policy{命中 nameserver-policy}
  PolicyNS[使用 policy 指定服务器查询]
  FallbackDomain{配置 fallback 且 IN 类 A/AAAA/CNAME 域名命中<br/>fallback-filter 的 geosite/domain}
  FallbackOnly[只使用 fallback 查询]
  Main[使用 nameserver 查询]
  Check{nameserver 失败、无 IP，或任一 IP 触发<br/>fallback-filter 的 geoip/ipcidr}
  Fallback[使用 fallback 结果]
  Answer[返回解析结果]

  Query --> Hosts
  Hosts -- 是 --> HostAnswer
  Hosts -- 否 --> Fake
  Fake -- 是 --> FakeAnswer
  Fake -- 否 --> Cache
  Cache -- 是 --> Answer
  Cache -- 否 --> Policy
  Policy -- 是 --> PolicyNS --> Answer
  Policy -- 否 --> FallbackDomain
  FallbackDomain -- 是 --> FallbackOnly --> Answer
  FallbackDomain -- 否 --> Main
  Main --> Check
  Check -- 是 --> Fallback --> Answer
  Check -- 否 --> Answer
```

### hosts

`use-hosts` 默认 `true`，只控制 DNS 查询链中的 `hosts` 阶段。

A/AAAA 查询遇到别名时，会在 `hosts` 表内继续跟随别名链；链尾是 IP 时直接用该 IP 应答，不附带 CNAME。

如果别名链的最终目标不在表中，则改为查询最终目标，并在应答中附上从原名称指向最终目标的 CNAME，不再继续查询 `hosts`。

CNAME 查询只命中别名类条目，只返回 CNAME 记录，不查询目标地址。

A/AAAA 查询命中条目但地址族不匹配时，返回空应答，不继续向上游查询。

内部解析遇到指向表外的别名时，保持按原名称查询，不会改查别名目标。

### fake-ip

A/AAAA 查询会从对应地址池分配 fake-ip 并应答；没有对应地址池或分配失败时返回空应答。

SVCB/HTTPS 查询直接返回空应答，不会转发给上游。

其他记录类型继续进行真实的上游查询。

被 `fake-ip-filter` 过滤的域名会走真实查询；它们的 SVCB/HTTPS 应答会剥除全部 IP hints。

### redir-host

`redir-host` 模式与 fake-ip 模式在进行真实查询时都会记录 IP 与域名的对应关系。

映射只记录全局单播 IP；由 `hosts` 直接应答的 IP 不受此限制。

### normal

`normal` 模式不记录 IP 与域名的对应关系。

### ipv6

两个相关开关中，顶层 `ipv6` 默认为 `true`，而 `dns.ipv6` 默认为 `false`。

DNS 查询链中只要两者有一个为 `false`，发往上游的 AAAA 查询就返回空应答；`hosts` 命中仍按 `hosts` 内容应答，SVCB/HTTPS 应答会剥除 IPv6 hints。

内部解析只受顶层 `ipv6` 影响。

### nameserver

同一解析组内的服务器会并发查询，采用最先得到的可用结果；错误、SERVFAIL 与 REFUSED 不算可用结果，NXDOMAIN 和空应答算可用结果。

各类型的结果都会按 TTL 缓存，只有 `_acme-challenge` 的 TXT 查询除外；缓存 TTL 取应答各段的最小值，TTL 为 0 时不缓存。

每个解析组拥有独立缓存；过期条目会以 TTL 1 应答，同时在后台发起刷新。

### fallback

`fallback` 只参与 IN 类的 A/AAAA/CNAME 查询；查询命中 `nameserver-policy` 时只询问策略指定的服务器。

域名命中 `fallback-filter` 的 `geosite` 或 `domain` 时，只查询 `fallback`。

其余情况先查询 `nameserver`：结果非空且所有 IP 都没有触发过滤条件时保留；查询失败、没有返回 IP，或任意一个 IP 触发过滤时改用 `fallback` 的结果；若 `fallback` 也失败，则整个查询失败。

`geoip-code: CN` 时，不在 CN 的地址会触发过滤，数据库中没有国家记录的地址也会触发，局域网地址不会触发；命中 `ipcidr` 同样会触发过滤。

`fallback-lazy-query` 默认 `false`，`nameserver` 与 `fallback` 并发查询，判定后取舍；设为 `true` 时只在需要时才查询 `fallback`。

### default-nameserver

各解析组上游服务器自己的域名由 `default-nameserver` 解析；其中的条目必须是纯 IP 或 `system`。
