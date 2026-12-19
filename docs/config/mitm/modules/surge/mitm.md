# HTTPS 解密 {#mitm}

`[MITM]` 为指定主机启用 HTTPS 解密，使 URL、头部、正文重写和 HTTP 脚本可以处理 HTTPS。使用前必须让客户端信任 Surge 的 CA 证书。

```text
[MITM]
hostname = -*.apple.com, -*.icloud.com, *
h2 = true
skip-server-cert-verify = true
```

## `hostname` {#hostname}

主机列表决定解密范围，默认端口为 443。支持 `*`、`?` 和 `-` 排除项；条目按顺序匹配，因此排除项应放在宽泛规则前。指定其他端口时写 `example.com:8443`；使用 `:0` 匹配所有端口。`hostname` 与配置 `mitm.hostname` 合并：配置条目在前，本模块 `%INSERT%` 条目按模块与行序插入，其余条目（含无标记与 `%APPEND%`）追加。

```text
hostname = -*.apple.com, -*.icloud.com, *
hostname = api.example.com:8443
```

## `hostname-disabled` {#hostname-disabled}

从最终 `hostname` 列表中按完全相同的条目（含 `-` 与端口）移除，适合临时停用某个主机。

## `skip-server-cert-verify` {#skip-server-cert-verify}

设为 `true` 时，把本模块 `hostname` 中未被排除且不是全 `*` 的主机写入 `mitm.skip-server-cert-verify-hostname`，只跳过这些上游的证书校验；不修改配置自身的 `mitm.skip-server-cert-verify`。`hostname` 含全 `*` 时记录 SkipVerifyAll 警告，`*` 本身不跳过校验，剩余具体主机照常处理；不会跳过所有服务器。客户端仍会收到宿主 CA 签发的证书。

## `h2` {#h2}

设为 `true` 后，MITM 连接使用 HTTP/2。

## `client-source-address` {#client-source-address}

限制只有指定来源地址的客户端启用 MITM；支持单个 IP、CIDR 和 `-` 排除项。未设置时对所有客户端启用。

```text
client-source-address = -192.168.1.2, 0.0.0.0/0
```

模块不能通过 `ca-p12`、`ca-passphrase` 或 `ca-keystore-name` 提供 CA 证书；这些键会被忽略并记为宿主管理 CA。证书固定（certificate pinning）的应用可能拒绝 MITM 证书。