# Hosts {#hosts-page}

`hosts` 是顶层域名映射，将域名映射到 IP 地址或另一个域名。支持通配域名：`*` 只匹配一个域名标签，`*.example.com` 只匹配一级子域；`+.example.com` 匹配 `example.com` 自身及任意层子域。精确域名优先于通配域名：

```yaml
hosts:
  api.example.com: 203.0.113.10
  cdn.example.com:
    - 203.0.113.11
    - 203.0.113.12
  internal.example.com: server:1.1.1.1
```

## hosts {#hosts}

值写 IP、别名域名、`lan` 或其列表；`lan` 表示使用局域网地址。列表顺序即目标顺序，一个域名映射到多个 IP 时，Stash 会随机选择一个连接。域名别名等同于 CNAME，解析时会转换为 IP。

### `server:1.1.1.1` {#hosts-server}

```yaml
hosts:
  internal.example.com: server:1.1.1.1
```

该域名的 `nameserver-policy`，服务器写法同 `dns`；`server:` 只写在单个值中，不与目标列表混写。

### `script:clean` {#hosts-script}

```yaml
hosts:
  internal.example.com: script:clean
```

由已声明的 `dns` 脚本解析，`script:` 后是脚本名；同样只写在单个值中。脚本名未声明时，该条目会被拒绝并从最终 Hosts 配置移除。
