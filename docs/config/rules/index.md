---
description: "Concord 路由规则：规则、匹配顺序、全部规则类型与修饰符、内置策略。"
---

# 路由规则

所有规则放在 `rules` 列表里，每一行的基本结构为 `类型,条件,目标[,附加参数]`。

目标可以是节点名、代理组名或[内置策略](#内置策略)名；规则类型不区分大小写。`MATCH` 不需要条件，写法是 `MATCH,目标`。

```{.yaml linenums="1"}
rules:
- DOMAIN,ad.com,REJECT
- DOMAIN-SUFFIX,google.com,auto
- DOMAIN-KEYWORD,google,auto
- DOMAIN-WILDCARD,*.google.com,auto
- DOMAIN-REGEX,^abc.*com,PROXY
- GEOSITE,youtube,PROXY

- IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
- IP-CIDR6,2620:0:2d0:200::7/32,auto
- IP-SUFFIX,8.8.8.8/24,PROXY
- IP-ASN,13335,DIRECT
- GEOIP,CN,DIRECT

- SRC-GEOIP,cn,DIRECT
- SRC-IP-ASN,9808,DIRECT
- SRC-IP-CIDR,192.168.1.201/32,DIRECT
- SRC-IP-SUFFIX,192.168.1.201/8,DIRECT

- DST-PORT,80,DIRECT
- SRC-PORT,7777,DIRECT

- IN-PORT,7890,PROXY
- IN-TYPE,SOCKS/HTTP,PROXY
- IN-USER,user1,PROXY
- IN-NAME,ss,PROXY
- REMATCH-NAME,rematch1,PROXY

- PROCESS-PATH,/usr/bin/wget,PROXY
- PROCESS-PATH,C:\Program Files\Google\Chrome\Application\chrome.exe,PROXY
- PROCESS-PATH-WILDCARD,/usr/*/wget,PROXY
- PROCESS-PATH-REGEX,.*bin/wget,PROXY
- PROCESS-PATH-REGEX,(?i).*Application\\chrome.*,PROXY

- PROCESS-NAME,curl,PROXY
- PROCESS-NAME,chrome.exe,PROXY
- PROCESS-NAME,com.termux,PROXY
- PROCESS-NAME-WILDCARD,*telegram*,PROXY
- PROCESS-NAME-REGEX,curl$,PROXY
- PROCESS-NAME-REGEX,(?i)Telegram,PROXY
- PROCESS-NAME-REGEX,.*telegram.*,PROXY
- UID,1001,DIRECT

- NETWORK,udp,DIRECT
- DSCP,4,DIRECT

- URL-REGEX,"^https://example\.com/ads/",REJECT-TINYGIF
- USER-AGENT,*HttpDNS*,REJECT
- SCRIPT,ad-check,REJECT

- RULE-SET,providername,proxy
- AND,((DOMAIN,baidu.com),(NETWORK,UDP)),DIRECT
- OR,((NETWORK,UDP),(DOMAIN,baidu.com)),REJECT
- NOT,((DOMAIN,baidu.com)),PROXY
- SUB-RULE,(NETWORK,tcp),sub-rule

- MATCH,auto
```

## 优先级

规则严格按列表顺序从上往下尝试，先命中的优先。

如果命中的目标无法承载当前请求（例如 UDP 请求选中了一个不支持 UDP 的出站），匹配会跳过这条规则，继续尝试后面的规则。

所有规则都未命中时，默认走 `DIRECT`。


- [域名与 IP 规则](./domain-ip.md)
- [入站与进程规则](./inbound-process.md)
- [HTTP 与逻辑规则](./http-logic.md)

### RULE-SET

用 `RULE-SET` 引用命名规则集合，集合本身要在 [rule-providers](../rule-providers/index.md) 中声明。


## 内置策略 {#内置策略}

下面这些名称不必在配置里定义，就能直接写成规则目标，行为见[预置出站](../proxies/built-in.md)：`DIRECT`、`REJECT`、`REJECT-DROP`、`PASS`、`PASS-RULE`、`COMPATIBLE`、`GLOBAL`，以及 `REJECT` 变体 `REJECT-NO-DROP`、`REJECT-TINYGIF`、`REJECT-IMG`、`REJECT-DICT`、`REJECT-ARRAY`、`REJECT-200`、`REJECT-VIDEO`。开启 `mesh.tailscale` 后还可以使用 `TAILSCALE`。

`PASS` 会让当前这条规则不生效，直接继续匹配下一条；若它出现在子规则中，则退出子规则。`PASS-RULE` 在子规则里只跳过当前这一条，接着尝试子规则中的后续条目；在主规则里遇到时，最终按 `REJECT` 处理。

各个 `REJECT` 变体都像 `REJECT` 一样拒绝连接，并在连接链中保留自己的名称。下面列出的具体应答只在 MITM 引擎按请求逐个路由时才会返回；普通连接不发送应答，读取会立即得到 EOF。`REJECT-DROP` 不属于这组变体：普通 TCP 连接会静默保持 60 秒才结束，MITM 逐请求路由时直接丢弃，连接链中同样保留它自己的名称。

#### REJECT

MITM 逐请求路由时返回状态码 404 的空响应。

#### REJECT-NO-DROP

和 `REJECT` 一样，在 MITM 逐请求路由时返回 404 空响应。

#### REJECT-TINYGIF

在 MITM 逐请求路由时返回状态码 200、类型为 `image/gif` 的 GIF 内容。

#### REJECT-IMG

与 `REJECT-TINYGIF` 等价，在 MITM 逐请求路由时返回 200 与 `image/gif` 的 GIF。

#### REJECT-DICT

在 MITM 逐请求路由时返回状态码 200、类型 `application/json`，正文为 `{}`。

#### REJECT-ARRAY

在 MITM 逐请求路由时返回状态码 200、类型 `application/json`，正文为 `[]`。

#### REJECT-200

在 MITM 逐请求路由时返回状态码 200 的空响应。

#### REJECT-VIDEO

与 `REJECT-200` 一样，在 MITM 逐请求路由时返回 200 空响应。

#### REJECT-DROP

不返回任何应答：普通 TCP 连接静默挂起 60 秒后结束，MITM 逐请求路由时直接 Drop。

## 附加参数

附加参数跟在目标后面，同样用逗号分隔。

### no-resolve

用于目标 IP 相关的规则（例如 `IP-CIDR`、`GEOIP`、`IP-ASN`、`RULE-SET`）。

默认情况下，这类规则会先解析域名以取得目标 IP；加上 `no-resolve` 后，不会为了本条规则发起解析。

如果前面的规则已经触发过解析并拿到了地址，带 `no-resolve` 的规则仍然会使用这个已知地址参与匹配。

### src

同样面向目标 IP 类规则。加上后改为比较来源 IP，而不是目标 IP，并且不会为了匹配去解析目标域名。

### extended-matching

可用于 `DOMAIN`、`DOMAIN-SUFFIX`、`DOMAIN-KEYWORD`、`DOMAIN-WILDCARD` 四种规则。

匹配范围除了目标域名，还包括实际拨号时使用的名称以及从流量中嗅探出的名称；嗅探出 SNI 需要先开启嗅探功能。当 MITM 引擎逐个路由请求时，请求头里的 `Host` 也会参与匹配。只要其中任意一个名称命中即可。

### requires-resolve

用于 `SCRIPT` 规则：会先解析主机名，再把得到的全部地址交给脚本，详见 [SCRIPT](./http-logic.md#script)。
