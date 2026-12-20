---
description: "Concord 配置配方：用 compose 将来源配置、脚本与 JSON Pointer 补丁组合成最终 profile。"
---

# 配置配方

配置配方（`compose`）把一个没有直接编辑的来源配置（例如订阅文件）作为来源，依次经过可选脚本和补丁，生成最终交给核心的 profile。

只含 `compose` 一个顶层键的 YAML 文件就是配方；`concord run -c` 会运行它生成的 profile。例如：

```{.yaml linenums="1"}
compose:
  source:
    path: subscription.yaml   # 相对路径从配方文件所在目录读取
    inbounds: false           # 来源不打开端口、监听器、隧道或自己的 DNS 服务
    system: false             # 来源不启用 iptables、不写系统时钟、不添加受信任证书
  script: rename.js
  providers: providers/subscription
  patch:
    - { op: replace, path: /mode, value: rule }
    - { op: merge, path: /dns, value: { ipv6: false, nameserver: [223.5.5.5] } }
    - { op: prepend, path: /rules, value: ["DOMAIN-SUFFIX,example.com,DIRECT"] }
```

配方生成 profile 时不会覆盖它所读取的来源文件。

## 文件结构

`compose` 必须是配方文件唯一的顶层键；在同一文件里把 `compose` 与其他键写在一起会被拒绝。配方中的相对路径都从配方文件所在目录读取；通过控制连接传入的配方则从主目录读取相对路径。

## source

来源配置及其允许设置的范围；这些限制既作用于来源原文，也作用于脚本的输出。

### source.path

必填，来源配置文件路径。空的来源会导致配方失败。

### source.inbounds

默认 `true`。设为 `false` 时关闭来源配置中会接受连接的入口：`port`、`socks-port`、`mixed-port`、`redir-port`、`tproxy-port`、`listeners`、`tunnels`、`ss-config`、`vmess-config`、`tuic-server`、Tailscale 入站与 `dns.listen`。补丁之后设置的内容属于你，不受这一限制。

### source.system

默认 `true`。设为 `false` 时关闭 `iptables` 与 `ntp.write-to-system`，并丢弃 `tls.custom-certificates`。补丁之后设置的内容同样保留。

## script

可选，指向一段在来源上运行的脚本。脚本提供 `main(config)`，参数是来源配置转换成的 JSON（`rules` 是列表，来源未写的配置段为空）；返回值是新的 profile，返回空值则沿用来源。脚本只有 `console`，不能访问文件或网络；返回结果还会再次按来源的规则检查。

## providers

可选，目录路径。设为某个目录后，来源中每个从 URL 或文件读取的代理集合与规则集合都会在该目录下获得自己的文件，来源不能自行决定核心把文件写到哪里。

## patch

补丁条目列表，按顺序应用。每个条目用 JSON Pointer（RFC 6901）指定位置：例如 `/dns/nameserver-policy/+.lan`，键里的 `/` 写作 `~1`、`~` 写作 `~0`，列表第一项写作 `/proxies/0`。空指针表示整个 profile，只有 `replace` 与 `merge` 接受。列表下标必须是不带前导零的数字，且指向已经存在的项；RFC 6902 中表示列表末尾的 `-` 不被接受，请用 `append` 追加。

| `op` | 作用 |
|---|---|
| `replace` | 设置该值，并创建路径上缺失的映射 |
| `merge` | 取一个映射并按 RFC 7386 合并：`null` 删除键，映射继续合并，其他值直接替换（包括出站引用） |
| `delete` | 删除该值；位置不存在时不做任何事 |
| `prepend`、`append` | 把 `value` 中的项加到列表开头或末尾 |

每个条目可以带 `if` 条件，按在此之前的条目处理后的文档求值：

```yaml
    - op: replace
      path: /dns
      value: { enable: true, enhanced-mode: fake-ip, nameserver: [223.5.5.5, "system://"] }
      if: { path: /dns/enable, is-not: true }
```

`if` 由 `path` 与 `is` 或 `is-not` 之一组成；不存在的位置按 `null` 判断，且不支持组合条件。补丁写入的出站引用按书写形式读取。

### 出站引用

补丁写入的规则或字段可以用候选列表引用出站，引用在整个补丁运行完后统一解析：

```yaml
    - op: prepend
      path: /rules
      value:
        - { rule: "DOMAIN-SUFFIX,video.example", outbound: [Streaming, Proxy], otherwise: match }
    - op: replace
      path: /mesh/tailscale/dialer-proxy
      value: { outbound: [Relay] }
```

`outbound` 按顺序取 profile 最终定义的第一个可用节点、策略组或内置出站；开启 Tailscale 时 `TAILSCALE` 也算可用。`otherwise` 指定候选都不存在时使用的出站：`match` 取来源最后一条 `MATCH` 规则的目标（来源没有 `MATCH` 时取 `DIRECT`）；未写 `otherwise` 时，该规则或字段会被丢弃。引用只能作为键的值或 `/rules` 中的条目出现，不能写进其他列表。只有补丁条目写入的值会被当作引用；来源或脚本输出中形状相同的映射只是普通值。引用可以合并或继续改写其下方路径（例如 `/rules/0/outbound/0`）。每处理完一个条目，被编辑位置在整体上构成引用，就会按引用处理：带 `rule` 与非空 `outbound` 的 `/rules` 条目，或带非空 `outbound` 的键值；留下 `otherwise` 却没有 `outbound`，或 `/rules` 条目只有 `outbound` 没有 `rule`，都会在该条目处报错。

## host-effects

默认 `true`。设为 `false` 时，无论来源、脚本还是补丁怎样设置，profile 都会关闭 TUN、外部控制器、`listeners`、`tunnels`、`ss-config`、`vmess-config`、`tuic-server`、Tailscale 入站、`iptables`、`ntp.write-to-system` 与 `dns.listen`。普通代理端口仍然保留，`tls` 信任的证书也仍然有效（`source.system: false` 会丢弃来源自带的证书）。当一份 profile 弄坏了设备网络时，这是安全的恢复方式。

## 命令行与宿主

- `concord run -c <recipe>`：运行配方生成的 profile。
- `concord run --compose <file>`：把配方文件中的字段覆盖到 `-c` 指定的配方上；若 `-c` 指定的是普通 profile，则把它当作来源。
- `concord -t -c <recipe>`：只检查配方生成的 profile；加 `--document` 还会输出生成的 profile 与 `digest`，生成失败时指出出错的步骤。

配方生成不出内容或 profile 无法加载时，错误会指明出错的步骤与位置；重载时当前运行配置不变，启动时核心使用内置默认配置，之后可由控制器替换。宿主可以用 `config.apply` 设置配方、用 `config.compose` 修改其中一部分：给出的字段覆盖当前值，`patch` 整体替换列表；这样设置的配方会优先于文件与 `--compose`，在 SIGHUP 重新读取时继续生效。配方关闭的设置与丢弃的引用不会保留到下一次应用；`profile.preview` 可以在不应用的情况下显示配方生成的结果。
