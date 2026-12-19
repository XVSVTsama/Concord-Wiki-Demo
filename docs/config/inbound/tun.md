# TUN

```{.yaml linenums="1"}
tun:
  enable: true
  device: utun0
  mtu: 9000
  auto-route: true
  auto-detect-interface: true
  strict-route: true
  dns-hijack:
    - any:53
  route-address:
    - 0.0.0.0/1
    - 128.0.0.0/1
    - "::/1"
    - "8000::/1"
  route-exclude-address:
    - 192.168.0.0/16
    - fc00::/7
  # congestion-controller: cubic # cubic / reno / bbr，默认 cubic
  # udp-timeout: 300
  # disable-icmp-forwarding: false
  # include-interface: [eth0]
  # exclude-interface: [eth1]
  # include-uid: [0]
  # exclude-uid: [1000]
  # exclude-src-port: [53]
  # exclude-dst-port: [53]
  # auto-redirect: false # 仅桌面 Linux，自动重定向 TCP，需 auto-route，默认 false
  # auto-redirect-input-mark: 8227 # 0x2023，0 使用默认
  # auto-redirect-output-mark: 8228 # 0x2024，0 使用默认
  # auto-redirect-iproute2-fallback-rule-index: 32768 # 0 使用默认
  # route-address-set: [cn] # ipcidr 规则提供者名，仅 nftables 模式
  # route-exclude-address-set: [private] # 排除的 ipcidr 规则提供者名
  # gso: false # Linux offload 始终启用，false 仅给出 info 提示
```

TUN 需要平台要求的权限来创建设备和修改路由。
ICMP echo 会被转发，只有 echo 应答返回。

## enable

启用 TUN，默认 `false`。

## device

TUN 网卡名称，默认由系统分配。macOS 只能使用 `utun` 加数字，如 `utun0`。

## mtu

最大传输单元，默认 `9000`。

## auto-route

自动设置全局路由，将全局流量路由进入 TUN 网卡，默认 `true`。
启用后，桌面平台上 TUN 同时成为系统 DNS 解析器。

## auto-detect-interface

自动选择流量出口接口，默认 `true`。

## strict-route

启用 `auto-route` 时执行严格的路由规则，默认 `false`。

*在 Linux 中*：让 TUN 未承载的地址族不可达，防止地址泄漏。

*在 Windows 中*：添加防火墙规则，放行本进程与 TUN 接口流量，阻断其他接口的 53 端口；TUN 无 IPv6 地址时阻断 IPv6（邻居发现除外）。

*在 macOS 中*：不生效。

## dns-hijack

DNS 劫持列表，默认 `[0.0.0.0:53]`。
匹配到的连接（UDP 与 TCP）导入内部 [DNS](../dns/index.md) 模块处理。

每项为 `地址:端口`，`any:53` 表示任意地址的 53 端口。
可带协议前缀，如 `tcp://any:53`。前缀不改变劫持范围，UDP 与 TCP 都会被劫持。

* macOS / Windows 上发往局域网 DNS 服务器的请求经局域网接口直达，不进入 TUN，`dns-hijack` 不作用于它
* Android 私人 DNS 使用 DNS-over-TLS（853 端口），不经 `dns-hijack` 的 53 端口匹配

## route-address

启用 `auto-route` 时路由自定义网段而非默认路由。CIDR 列表。

## route-exclude-address

启用 `auto-route` 时排除自定义网段。CIDR 列表。

旧写法 `inet4-route-address`、`inet6-route-address`、`inet4-route-exclude-address`、`inet6-route-exclude-address` 仍可使用。
其条目会追加到对应的 `route-address` / `route-exclude-address` 列表中。

## auto-redirect

仅桌面 Linux 生效，默认 `false`；需要同时启用 `auto-route`。启用后，内核把 TUN 本会捕获的 TCP 重定向到本核的监听端口，再按原目标地址路由，作为 TUN 入站的 `Redir` 流量；UDP 与 ICMP 仍走 TUN。

优先使用 nftables，规则位于表 `inet concord`：内核支持拥有表（Linux 5.12 及以上）时随进程移除，否则由下一次在桌面 Linux 上启动且带 `auto-route` 的 TUN 清理。nftables 模式下，OpenWrt fw4 通过 `/etc/nftables.d/0-concord-auto-redirect.nft` 放行（并执行 `fw4 reload`），Docker 在 `DOCKER-USER` 链首加入放行规则（Docker 重建该链后重新加入）。

没有 nftables，或环境变量 `DISABLE_NFTABLES` 为真时，改用 `iptables-restore` 安装 `concord-*` 链；`iptables` 与 `iptables-restore` 须位于 `/usr/sbin`、`/usr/bin`、`/sbin` 或 `/bin`。`route-address-set` 与 `route-exclude-address-set` 仅支持 nftables。两种后端都不可用或 iptables 拒绝规则时，TUN 启动但不重定向，记录警告且不设置标记。

iptables 规则、fw4 文件与 Docker 放行项不随进程退出消失：TUN 停止时清理；核被杀死时，由下一个以 root 运行、初始化或启动带 `auto-route` 的 TUN 的核清理（若当时没有另一个核的 `auto-redirect` 在运行）。在此期间这些规则保持，iptables 模式下被重定向的 TCP 与被劫持的 DNS 在核再次运行前会失败。

同一网络命名空间只运行一个 `auto-redirect`（无论后端）；一个核持有时，另一个核请求 `auto-redirect` 的 TUN 启动失败且不改变现有状态。

## auto-redirect-input-mark

输入方向 mark，默认值 `0x2023`（8227）；写 `0` 使用默认值。仅在启用 `route-address-set` 或 `route-exclude-address-set` 的 nftables `auto-redirect` 中生效。输入与输出 mark 在取默认值后不能相同，否则配置被拒；使用地址集合时，顶层 `routing-mark` 须为 `0` 或等于输出 mark，否则配置被拒。

## auto-redirect-output-mark

输出方向 mark，默认值 `0x2024`（8228）；写 `0` 使用默认值。该 mark 也设置在核自身的连接上。其余条件同 `auto-redirect-input-mark`。

## auto-redirect-iproute2-fallback-rule-index

iproute2 回退规则序号，默认 `32768`；写 `0` 使用默认值。仅在 nftables 的 mark 模式中使用。

## route-address-set

`ipcidr` 规则提供者名称列表（按顺序合并）；仅在桌面 Linux 的 `auto-redirect` 与 nftables 下生效。与 `route-exclude-address-set` 任一非空时，改由 nftables 决定捕获并用 mark 标记入 TUN 的包，TUN 自身策略路由不再决定捕获范围。名称找不到规则提供者时配置被拒；提供者 `behavior` 不是 `ipcidr` 时不贡献网段；提供者更新会应用到运行中的 TUN。`route-address-set` 中某地址族没有任何网段时，该地址族的全部流量都进入重定向。

## route-exclude-address-set

`ipcidr` 规则提供者名称列表，排除不重定向的网段；条件与 `route-address-set` 相同，任一非空时同样进入 mark 模式。

## congestion-controller

TUN 内部 TCP 拥塞控制算法，可选值 `cubic/reno/bbr`，默认 `cubic`。

## udp-timeout

UDP NAT 过期时间，单位秒，默认 `300`。

## disable-icmp-forwarding

禁用 ICMP 转发，默认 `false`。

## gso

Linux 上只要设备支持就始终使用 offload，与 `gso` 无关；写 `gso: false` 只会记录一条 `info` 提示说明 offload 仍开启。其他平台没有 offload。

## include-interface

限制被路由的接口。默认不限制；仅 Linux 生效，并需要 `auto-route`。

## exclude-interface

排除路由的接口。默认不限制；`include-interface` 非空时本项被忽略；仅 Linux 生效，并需要 `auto-route`。

## include-uid

只路由所列用户的流量。默认不限制；仅 Linux 下被支持，并且需要 `auto-route`。

## exclude-uid

排除所列用户。默认不限制；仅 Linux 下被支持，并且需要 `auto-route`。

## exclude-src-port

按来源端口排除被 TUN 路由的流量。端口号列表，默认不限制；仅 Linux 生效，并需要 `auto-route`。

## exclude-dst-port

按目标端口排除被 TUN 路由的流量。端口号列表，默认不限制；仅 Linux 生效，并需要 `auto-route`。
