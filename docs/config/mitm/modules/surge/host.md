# 本地 DNS 映射 {#host}

`[Host]` 把域名映射到 IP、别名、指定 DNS 服务器或 DNS 脚本。IP、别名与 `script:` 条目并入配置 `hosts`；`server:` 条目并入配置 `dns.nameserver-policy`，两类目标各自保存，互不覆盖。匹配按精确域名优先于通配域名进行；同一目标重复声明时后写条目覆盖先写条目，模块条目优先于配置自身条目，不按模块行顺序逐条匹配。

```text
[Host]
api.example.com = 1.2.3.4, 5.6.7.8
*.dev.example.com = 10.0.0.10
www.example.com = origin.example.com
private.example.com = server:1.1.1.1
dynamic.example.com = script:resolve
```

## IP 映射 {#ip}

值可以是一个或多个 IPv4/IPv6 地址，多个地址用逗号分隔；多元素列表不能与别名混写。`lan` 也可作为单值目标，表示本机局域网地址。

## 通配符 {#wildcard}

支持 `*.example.com`（只匹配一级子域，不含 `example.com` 自身）与 `+.example.com`（匹配 `example.com` 自身及任意层子域）等通配域名。`*` 与 `+` 必须占整个标签，不支持 `?`，`*example.com` 这类写法非法。

## 别名 {#alias}

值为另一个主机名时按别名解析；目标名会继续通过 `hosts` 表解析直到得到 IP，循环引用会在加载时报错。别名只能单独作为整个值，不能与 IP 或 `server:` 在同一行混写。

## 指定 DNS 服务器 {#server}

值以 `server:` 开头时，`server:` 后是一个 DNS 服务器（写法同 `[General]` 的 `dns-server`，支持 IP、`IP:端口`、`system`/`syslib`、加密 DNS URL 等）；该条目写入配置的 `dns.nameserver-policy`，不写入 `hosts`。`server:` 只能单独作为整个值，不能与其他目标组合。

```text
example.com = server:8.8.8.8
local-device = server:system
```

## DNS 脚本 {#script}

`script:<name>` 引用已声明的 `dns` 脚本（可在本模块 `[Script]` 或配置中声明），条目写入配置 `hosts`，由同名脚本应答。脚本名未声明时，该条目会被移除并记录警告。

```text
[Host]
api.example.com = script:resolve
[Script]
resolve = type=dns,script-path=resolve.js
```
