# 通用设置 {#general}

`[General]` 保存 DNS、代理绕过和 Surge VIF 等全局设置。键名不区分大小写；未写出的键沿用配置原值。

```text
[General]
dns-server = 223.5.5.5, system
encrypted-dns-server = https://dns.example/dns-query
skip-proxy = localhost, *.local
always-real-ip = *.example.com
tun-excluded-routes = 192.168.0.0/16
tun-included-routes = 10.0.0.0/8
```

在模块中，列表值可用 `%INSERT%` 放到配置列表前、`%APPEND%` 放到配置列表后；不写标记时替换该列表。`force-http-engine-hosts` 与 `tun-included-routes` 是例外：标记不改变位置，按行序累积。

## DNS {#dns}

### `dns-server`

普通 DNS 服务器的逗号分隔列表，写法与 `encrypted-dns-server` 相同：可写 IP、`IP:端口`、裸 `system`/`syslib`、`udp://`、`tcp://`、`tls://`、`https://`、`http://`、`quic://`、`dhcp://`、`rcode://` 或 `h3://` 等形式。带协议的地址在 `://` 后必须非空；系统 DNS 写裸 `system`/`syslib`（内部转为 `system://`）。

```text
dns-server = 223.5.5.5, 223.5.5.5:5353, system, https://dns.example/dns-query
```

只配置本项时，条目按标记进入配置 `dns.nameserver`。与 `encrypted-dns-server` 同时配置时，`dns.nameserver` 只取 `encrypted-dns-server` 的条目；本项的纯 IP 与 `system`/`syslib` 条目进入配置 `dns.default-nameserver`，URL 形式不进入；未写出的列表保持不变。

### `encrypted-dns-server`

加密 DNS URL 列表，写法同 `dns-server`，支持 `https://`、`h3://`、`quic://`、`tls://` 和 `tcp://` 等形式。

```text
encrypted-dns-server = https://dns.example/dns-query
```

同时配置 `dns-server` 时，`dns.nameserver` 只取本项条目。

## 常用网络键 {#network}

| 键 | 作用 |
| --- | --- |
| `skip-proxy` | 指定绕过系统代理的域名、地址或 CIDR，写入 `bypass-domain` |
| `always-real-ip` | 对匹配的主机返回真实 IP，不返回 fake IP，写入 `dns.fake-ip-filter` |
| `tun-excluded-routes` | 从路由中排除 IPv4/IPv6 CIDR，写入 `route-exclude-address` |
| `tun-included-routes` | 将指定 IPv4/IPv6 CIDR 加入路由，写入 `route-address` |
| `force-http-engine-hosts` | 解析为模块视图的 `force-http-hostname` 列表供宿主查看/决定，核心运行时不直接应用 |

```text
[General]
skip-proxy = %INSERT% localhost, *.local
always-real-ip = %APPEND% *.example.com
force-http-engine-hosts = api.example.com:8080
```

`skip-proxy` 是系统代理绕过设置，不等同于让规则直接连接。`tun-included-routes` 与 `tun-excluded-routes` 只影响 VIF 流量。
