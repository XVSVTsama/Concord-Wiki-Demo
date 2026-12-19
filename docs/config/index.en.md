---
description: "Concord configuration overview: top-level fields of the Clash profile format, a minimal example and entry points to each configuration chapter."
---

# Configuration Architecture Overview

The configuration file is a Clash profile in YAML format.

Top-level fields consist of global scalars and configuration sections. Global scalars include ports, mode, and logging. Configuration sections include `dns`, `tun`, `proxies`, and `rules`.

<div class="grid cards" markdown>

- :material-cog-outline: &nbsp; __[General settings][general]__

    Top-level scalar fields, external control, Geo data

- :material-login: &nbsp; __[Inbound traffic][inbound]__

    Proxy ports, TUN, `listeners` servers

- :material-logout: &nbsp; __[Outbound proxies][proxie]__

    Node protocols and common fields

- :material-format-list-group: &nbsp; __[Proxy groups][proxy-group]__

    Routing groups such as select, url-test, and smart

- :material-shuffle-variant: &nbsp; __[Routing rules][rule]__

    Rule syntax and matching order

- :material-dns-outline: &nbsp; __[DNS][dns]__

    Upstreams, fake-ip, hosts

- :material-shield-lock: &nbsp; __[MITM][mitm]__

    HTTPS interception, rewrites, scripts and modules

- :material-lan: &nbsp; __[Mesh][mesh]__

    Join a tailnet and take over routing

</div>

## Minimal example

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

For a complete configuration with subscriptions, a smart group, and commented switches, see the [complete example](../handbook/example.md).

Nodes that fail to parse are set aside and listed in the JSON warnings in the output; the rest loads as usual. A node that fails later during outbound construction is also set aside with a warning; `-t` only checks configuration parsing and does not run outbound construction.

## Top-level structure

### `mixed-port`

HTTP and SOCKS mixed proxy inbound port; `0` disables it. [Inbound](inbound/index.md)

### `port`

HTTP proxy inbound port; `0` disables it. [Inbound](inbound/index.md)

### `socks-port`

SOCKS proxy inbound port; `0` disables it. [Inbound](inbound/index.md)

### `redir-port`

redirect inbound port; `0` disables it. [Inbound](inbound/index.md)

### `tproxy-port`

TProxy inbound port; `0` disables it. [Inbound](inbound/index.md)

### `allow-lan`

Allow LAN devices to access the proxy; default `false`. [General settings](general.md)

### `bind-address`

Bind address for proxy ports; default `"*"`. [General settings](general.md)

### `lan-allowed-ips`

Source IP ranges allowed to connect. [General settings](general.md)

### `lan-disallowed-ips`

Source IP ranges denied connection. [General settings](general.md)

### `authentication`

Username and password for proxy inbound authentication. [General settings](general.md)

### `skip-auth-prefixes`

IP ranges that skip authentication. [General settings](general.md)

### `mode`

Running mode: `rule`, `global`, `direct`; default `rule`. [General settings](general.md)

### `log-level`

Log level; default `info`. [General settings](general.md)

### `ipv6`

Whether the kernel accepts IPv6 traffic; default `true`. [General settings](general.md)

### `find-process-mode`

Process matching mode; default `strict`. [General settings](general.md)

### `unified-delay`

Unified-delay testing; default `false`. [General settings](general.md)

### `tcp-concurrent`

Concurrent TCP connections; default `false`. [General settings](general.md)

### `keep-alive-idle`

Maximum TCP Keep Alive idle time, in seconds. [General settings](general.md)

### `keep-alive-interval`

TCP Keep Alive packet interval, in seconds. [General settings](general.md)

### `disable-keep-alive`

Disable TCP Keep Alive; default `false`. [General settings](general.md)

### `interface-name`

Outbound interface. [General settings](general.md)

### `routing-mark`

Default traffic mark for outbound connections on Linux. [General settings](general.md)

### `global-ua`

User agent used for downloading external resources. [General settings](general.md)

### `external-controller`

Clash REST API listen address. [General settings](general.md)

### `secret`

API access secret. [General settings](general.md)

### `external-controller-cors`

API CORS header settings. [General settings](general.md)

### `dns`

DNS resolution settings. [DNS](dns/index.md)

### `hosts`

Static host mapping. [hosts](dns/hosts.md)

### `tun`

TUN inbound。[Tun](inbound/tun.md)

### `sniffer`

[Domain sniffing](sniff/index.md)

### `listeners`

Protocol server inbound list. [Inbound](inbound/index.md)

### `ss-config`

Shadowsocks server shortcut. [Inbound](inbound/index.md)

### `vmess-config`

VMess server shortcut. [Inbound](inbound/index.md)

### `tuic-server`

TUIC server configuration. [Inbound](inbound/index.md)

### `tunnels`

Traffic forwarding tunnels。[Tunnels](tunnels.md)

### `proxies`

Outbound nodes。[Outbound proxies](proxies/index.md)

### `proxy-providers`

[Proxy providers](proxy-providers/index.md)

### `proxy-groups`

Proxy groups。[Proxy groups](proxy-groups/index.md)

### `rules`

Routing rules. [Routing rules](rules/index.md)

### `sub-rules`

Sub-rules. [Sub-rules](sub-rule.md)

### `rule-providers`

[Rule providers](rule-providers/index.md)

### `geox-url`

Geo data download URLs. [General settings](general.md)

### `geo-auto-update`

Automatically update Geo data; default `false`. [General settings](general.md)

### `geo-update-interval`

Geo data update interval in hours; default `24`. [General settings](general.md)

### `profile`

Persistence of proxy group selections and fake-ip mappings。[General settings](general.md)

### `tls`

Custom CA certificates。[General settings](general.md)

### `mitm`

HTTPS interception and modules。[MITM](mitm/index.md)

### `mesh`

Tailscale networking。[Mesh](mesh/index.md)

### `ntp`

NTP time synchronization。[NTP](ntp/index.md)

### `experimental`

Experimental options。[Experimental settings](experimental.md)

### `memory-watchdog`

Process memory watchdog; disabled by default. [General settings](general.md)

### `memory-limit`

Fixed memory limit in bytes; default `0` (no fixed limit). [General settings](general.md)

### `memory-safety-margin`

Safety margin in bytes; default `0`. [General settings](general.md)

### `memory-report-only`

Report-only mode; default `false`. [General settings](general.md)


[general]: ./general.md
[inbound]: ./inbound/index.md
[proxy-group]: ./proxy-groups/index.md
[proxie]: ./proxies/index.md
[rule]: ./rules/index.md
[dns]: ./dns/index.md
[mitm]: ./mitm/index.md
[mesh]: ./mesh/index.md
