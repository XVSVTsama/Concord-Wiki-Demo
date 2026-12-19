# 过滤规则 {#filter}

```text
host-suffix, ads.example.com, reject
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### 完整形式 {#full-form}

```text
<类型>,<载荷>,<策略>[,选项…]
```

各段两侧的空格不计。

### 类型与策略 {#type-and-policy}

类型不分大小写、无默认，策略必填、无默认策略。

### 判定顺序 {#judging-order}

```text
host-suffix, ads.example.com, reject
host-suffix, example.com, direct
```

模块规则排在配置规则之前，行与行之间保持片段中的顺序，连接按顺序判定，第一条命中的规则决定策略。

### 策略段 {#policy-part}

策略段的取值见下文各策略节，其余名字按原文经 `module-policy` 映射到配置中的出站名。

### 选项段 {#options-part}

`force-cellular`、`multi-interface`、`multi-interface-balance` 与 `via-interface` 选项会被过滤，不映射到配置。

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
host-suffix, example.com, proxy, extended-matching
```

## `host` {#host}

```text
host, www.example.com, proxy
```

### 载荷 {#host-payload}

### 省略时 {#host-omitted}

### `DOMAIN` 匹配 {#host-matching}

按 Surge 的 `DOMAIN` 匹配，目标域名与载荷完全相同时命中，子域名不命中。

### `extended-matching` {#host-extended-matching}

```text
host, www.example.com, proxy, extended-matching
```

## `host-suffix` {#host-suffix}

```text
host-suffix, example.com, reject
```

### 载荷 {#host-suffix-payload}

### 省略时 {#host-suffix-omitted}

### `DOMAIN-SUFFIX` 匹配 {#host-suffix-matching}

按 Surge 的 `DOMAIN-SUFFIX` 匹配，目标域名等于载荷，或是载荷的子域名时命中。

### 命中与不命中 {#host-suffix-examples}

```text
example.com
ads.example.com
badexample.com
```

上例命中 `example.com` 与 `ads.example.com`，不命中 `badexample.com`。

### `extended-matching` {#host-suffix-extended-matching}

## `host-keyword` {#host-keyword}

```text
host-keyword, ads, reject
```

### 载荷 {#host-keyword-payload}

载荷是域名中出现的一段文字。

### 省略时 {#host-keyword-omitted}

### `DOMAIN-KEYWORD` 匹配 {#host-keyword-matching}

按 Surge 的 `DOMAIN-KEYWORD` 匹配，目标域名包含载荷文字时命中，不要求位于标签边界。

### `extended-matching` {#host-keyword-extended-matching}

## `host-wildcard` {#host-wildcard}

```text
host-wildcard, *.example.com, proxy
```

### 载荷 {#host-wildcard-payload}

### `*` 与 `?` {#host-wildcard-chars}

`*` 匹配零个或多个字符，`?` 匹配一个字符。

### 省略时 {#host-wildcard-omitted}

### `DOMAIN-WILDCARD` 匹配 {#host-wildcard-matching}

按 Surge 的 `DOMAIN-WILDCARD` 匹配，`*` 可以跨 `.` 匹配。

### `extended-matching` {#host-wildcard-extended-matching}

## `ip-cidr` {#ip-cidr}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
ip-cidr, 203.0.113.10, direct
```

### 载荷 {#ip-cidr-payload}

载荷是 IPv4 CIDR，或单个 IPv4 地址，单个地址按 `/32` 计。

### 省略 `no-resolve` 时 {#ip-cidr-omitted}

### `IP-CIDR` 匹配 {#ip-cidr-matching}

按 Surge 的 `IP-CIDR` 匹配目标 IP。

### `no-resolve` 选项 {#ip-cidr-no-resolve}

## `ip6-cidr` {#ip6-cidr}

```text
ip6-cidr, 2001:db8::/32, direct
ip6-cidr, 2001:db8::1, direct
```

### 载荷 {#ip6-cidr-payload}

载荷是 IPv6 CIDR，或单个 IPv6 地址，单个地址按 `/128` 计。

### 省略 `no-resolve` 时 {#ip6-cidr-omitted}

### `IP-CIDR6` 匹配 {#ip6-cidr-matching}

按 Surge 的 `IP-CIDR6` 匹配目标 IPv6 地址。

### `no-resolve` 选项 {#ip6-cidr-no-resolve}

## `geoip` {#geoip}

```text
geoip, CN, direct
```

### 载荷 {#geoip-payload}

载荷是国家代码。

### 省略 `no-resolve` 时 {#geoip-omitted}

### `GEOIP` 匹配 {#geoip-matching}

按 Surge 的 `GEOIP` 匹配，目标 IP 所属国家与载荷相同时命中。

### `no-resolve` 选项 {#geoip-no-resolve}

## `ip-asn` {#ip-asn}

```text
ip-asn, 13335, proxy
```

### 载荷 {#ip-asn-payload}

载荷是 ASN 数字。

### 省略 `no-resolve` 时 {#ip-asn-omitted}

### `IP-ASN` 匹配 {#ip-asn-matching}

按 Surge 的 `IP-ASN` 匹配目标 IP 所属的 ASN，依据 `ASN.mmdb`。

### `ASN.mmdb` 未加载时 {#ip-asn-not-loaded}

该文件尚未加载时，本行不命中。

### `no-resolve` 选项 {#ip-asn-no-resolve}

## `user-agent` {#user-agent}

```text
user-agent, *HttpDNS*, reject
```

### 载荷 {#user-agent-payload}

载荷是 User-Agent 匹配串，区分大小写，`*`、`?` 通配同 `host-wildcard`。

### `*` 与 `?` {#user-agent-chars}

### 省略时 {#user-agent-omitted}

### `USER-AGENT` 匹配 {#user-agent-matching}

按 Surge 的 `USER-AGENT` 匹配 HTTP 请求的 `User-Agent` 头。

### 规则表位置 {#user-agent-position}

## `no-resolve` {#no-resolve}

```text
ip-cidr, 203.0.113.0/24, proxy, no-resolve
```

### 位置 {#no-resolve-position}

### 省略时 {#no-resolve-omitted}

省略时，`ip-cidr`、`ip6-cidr`、`geoip`、`ip-asn` 四类行对域名目标触发 DNS 解析，以解析出的 IP 判定。

### 域名目标 {#no-resolve-domain}

带本选项时，域名目标不为本行解析，目标本身是 IP 时照常判定。

### 更早规则已解析时 {#no-resolve-earlier}

更早的规则已经触发解析时，本行仍以解析结果判定。

### 作用范围 {#no-resolve-scope}

## `extended-matching` {#extended-matching}

```text
host-suffix, example.com, proxy, extended-matching
```

### 位置 {#extended-matching-position}

### 省略时 {#extended-matching-omitted}

省略时，域名条件只按目标域名判定。

### 四类行 {#extended-matching-types}

带本选项时，`host`、`host-suffix`、`host-keyword`、`host-wildcard` 四类行的域名条件同时匹配下节所列名称。

### 匹配名称 {#extended-matching-names}

除目标域名外，同时匹配拨号所用名称、嗅探到的名称（SNI 需开启嗅探）与请求的 `Host` 头（MITM 引擎逐个路由请求时），任一命中即命中本行。

## 策略 {#policy}

`direct`、`reject` 等策略不分大小写，作用同 Surge `[Rule]` 中的同名策略；`proxy` 同 `PROXY`。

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
