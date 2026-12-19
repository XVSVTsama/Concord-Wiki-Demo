---
description: "Concord 配置总览：Clash profile 格式的顶层字段、最小示例与各配置章节入口。"
---

# 配置架构总览

配置文件为 YAML 格式的 Clash profile。

顶层字段分为全局标量与配置段。全局标量如端口、模式、日志。配置段如 `dns`、`tun`、`proxies`、`rules`。

<div class="grid cards" markdown>

- :material-cog-outline: &nbsp; __[全局配置][general]__

    顶层标量字段、外部控制、Geo 数据

- :material-login: &nbsp; __[流量入站][inbound]__

    代理端口、TUN、listeners 服务端

- :material-logout: &nbsp; __[出站代理][proxie]__

    节点协议与通用字段

- :material-format-list-group: &nbsp; __[策略组][proxy-group]__

    select、url-test、smart 等选路组

- :material-shuffle-variant: &nbsp; __[路由规则][rule]__

    规则语法与匹配顺序

- :material-dns-outline: &nbsp; __[DNS][dns]__

    上游、fake-ip、hosts

- :material-shield-lock: &nbsp; __[MITM][mitm]__

    HTTPS 拦截、重写、脚本与模块

- :material-lan: &nbsp; __[Mesh][mesh]__

    加入 tailnet 组网并接管路由

</div>

## 最小示例

```{.yaml linenums="1"}
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
ipv6: true
external-controller: 127.0.0.1:9090
secret: ""

proxies:
- name: example
  type: socks5
  server: 127.0.0.1
  port: 1080

proxy-groups:
- name: PROXY
  type: select
  proxies:
  - example
  - DIRECT

rules:
- DOMAIN-SUFFIX,example.com,PROXY
- MATCH,DIRECT
```

带订阅、smart 组与注释开关的整份配置见[完整示例](../handbook/example.md)。

节点解析失败时会被搁置，并列在输出的 JSON 警告中，其余部分照常加载。节点在后续出站构建阶段失败时，也会被搁置并产生警告；使用 `-t` 只检查配置解析，不执行出站构建。

## 顶层结构

### `mixed-port`

HTTP 与 SOCKS 混合代理入站端口，`0` 表示关闭。[入站](inbound/index.md)

### `port`

HTTP 代理入站端口，`0` 表示关闭。[入站](inbound/index.md)

### `socks-port`

SOCKS 代理入站端口，`0` 表示关闭。[入站](inbound/index.md)

### `redir-port`

redirect 入站端口，`0` 表示关闭。[入站](inbound/index.md)

### `tproxy-port`

TProxy 入站端口，`0` 表示关闭。[入站](inbound/index.md)

### `allow-lan`

允许局域网设备访问代理，默认 `false`。[全局配置](general.md)

### `bind-address`

代理端口绑定地址，默认 `"*"`。[全局配置](general.md)

### `lan-allowed-ips`

允许连接的源 IP 地址段。[全局配置](general.md)

### `lan-disallowed-ips`

禁止连接的源 IP 地址段。[全局配置](general.md)

### `authentication`

代理入站认证用户名与密码。[全局配置](general.md)

### `skip-auth-prefixes`

跳过认证的 IP 段。[全局配置](general.md)

### `mode`

运行模式：`rule`、`global`、`direct`，默认 `rule`。[全局配置](general.md)

### `log-level`

日志等级，默认 `info`。[全局配置](general.md)

### `ipv6`

是否允许内核接受 IPv6 流量，默认 `true`。[全局配置](general.md)

### `find-process-mode`

进程匹配模式，默认 `strict`。[全局配置](general.md)

### `unified-delay`

统一延迟测速，默认 `false`。[全局配置](general.md)

### `tcp-concurrent`

TCP 并发连接，默认 `false`。[全局配置](general.md)

### `keep-alive-idle`

TCP Keep Alive 最大空闲时间，单位秒。[全局配置](general.md)

### `keep-alive-interval`

TCP Keep Alive 包间隔，单位秒。[全局配置](general.md)

### `disable-keep-alive`

禁用 TCP Keep Alive，默认 `false`。[全局配置](general.md)

### `interface-name`

出站接口。[全局配置](general.md)

### `routing-mark`

Linux 出站连接的默认流量标记。[全局配置](general.md)

### `global-ua`

外部资源下载使用的 UA。[全局配置](general.md)

### `external-controller`

Clash REST API 监听地址。[全局配置](general.md)

### `secret`

API 访问密钥。[全局配置](general.md)

### `external-controller-cors`

API CORS 标头配置。[全局配置](general.md)

### `dns`

DNS 解析配置。[DNS](dns/index.md)

### `hosts`

静态主机映射。[hosts](dns/hosts.md)

### `tun`

TUN 入站。[Tun](inbound/tun.md)

### `sniffer`

[域名嗅探](sniff/index.md)

### `listeners`

协议服务端入站列表。[入站](inbound/index.md)

### `ss-config`

Shadowsocks 服务端快捷入口。[入站](inbound/index.md)

### `vmess-config`

VMess 服务端快捷入口。[入站](inbound/index.md)

### `tuic-server`

TUIC 服务端配置。[入站](inbound/index.md)

### `tunnels`

流量转发隧道。[流量隧道](tunnels.md)

### `proxies`

出站节点。[出站代理](proxies/index.md)

### `proxy-providers`

[代理集合](proxy-providers/index.md)

### `proxy-groups`

策略组。[代理组](proxy-groups/index.md)

### `rules`

路由规则。[路由规则](rules/index.md)

### `sub-rules`

子规则。[子规则](sub-rule.md)

### `rule-providers`

[规则集合](rule-providers/index.md)

### `geox-url`

Geo 数据下载地址。[全局配置](general.md)

### `geo-auto-update`

自动更新 Geo 数据，默认 `false`。[全局配置](general.md)

### `geo-update-interval`

Geo 数据更新间隔，单位小时，默认 `24`。[全局配置](general.md)

### `profile`

策略组选择与 fake-ip 映射的持久化。[全局配置](general.md)

### `tls`

自定义 CA 证书。[全局配置](general.md)

### `mitm`

HTTPS 拦截与模块。[MITM](mitm/index.md)

### `mesh`

Tailscale 组网。[Mesh](mesh/index.md)

### `ntp`

NTP 时间同步。[NTP](ntp/index.md)

### `experimental`

实验性选项。[实验性配置](experimental.md)

### `memory-watchdog`

进程内存看门狗，默认关闭。[全局配置](general.md)

### `memory-limit`

固定内存上限，单位字节，默认 `0`（不设固定上限）。[全局配置](general.md)

### `memory-safety-margin`

安全余量，单位字节，默认 `0`。[全局配置](general.md)

### `memory-report-only`

仅报告模式，默认 `false`。[全局配置](general.md)


[general]: ./general.md
[inbound]: ./inbound/index.md
[proxy-group]: ./proxy-groups/index.md
[proxie]: ./proxies/index.md
[rule]: ./rules/index.md
[dns]: ./dns/index.md
[mitm]: ./mitm/index.md
[mesh]: ./mesh/index.md
