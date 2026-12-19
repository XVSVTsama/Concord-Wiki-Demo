---
description: "Concord MITM：hostname、hostname-disabled、skip-server-cert-verify、skip-server-cert-verify-hostname、client-source-address、auto-quic-block 与 h2。"
---

# hostname / hostname-disabled / skip-server-cert-verify / skip-server-cert-verify-hostname / client-source-address / auto-quic-block / h2

## hostname {#hostname}

```{.yaml linenums="1"}
mitm:
  hostname:
    - "-ads.example.com"
    - "*.example.com"
```

要解密的主机列表，默认为空。没写进来的 HTTPS 主机不会被解密。按列表顺序取首个匹配项；排除项放在宽规则后可能不会生效。

### `*.example.com, api.example.com` {#hostname-语法}

```yaml
hostname:
  - "*.example.com, api.example.com"
  - "API.EXAMPLE.COM"
```

仅大小写不同的写法等价。令牌条目不带端口。

#### - {#hostname-exclude}

```yaml
- "-ads.example.com"
```

排除。

#### :8443 {#hostname-port}

```yaml
- "api.example.com:8443"
- "[fd7a::1]:8443"
```

限定到该端口。

#### &lt;ip-address&gt; {#hostname-ip-address}

```yaml
- "<ip-address>"
- "-<ip-address>"
```

`<ip-address>` 表示以 IP 地址直连、无 SNI 名称的服务器。

#### &lt;ipv4-address&gt; {#hostname-ipv4-address}

```yaml
- "<ipv4-address>"
- "-<ipv4-address>"
```

`<ipv4-address>` 表示以 IPv4 地址直连、无 SNI 名称的服务器。

#### &lt;ipv6-address&gt; {#hostname-ipv6-address}

```yaml
- "<ipv6-address>"
- "-<ipv6-address>"
```

`<ipv6-address>` 表示以 IPv6 地址直连、无 SNI 名称的服务器。

#### &lt;simple-hostname&gt; {#hostname-simple-hostname}

```yaml
- "<simple-hostname>"
- "-<simple-hostname>"
```

`<simple-hostname>` 表示不带点的名称。

#### api.example.com. {#hostname-trailing-dot}

```yaml
- "api.example.com."
- "api.example.com"
```

与不带 `.` 等价。

#### fd7a::1 {#hostname-bare-ipv6}

```yaml
- "fd7a::1"
- "[fd7a::1]:8443"
```

不限定端口。

## hostname-disabled {#hostname-disabled}

列表，默认为空。

### 与 hostname 完全相同的条目 {#hostname-disabled-identical}

```yaml
hostname:
  - "*.example.com"
hostname-disabled:
  - "*.example.com"
```

与 `hostname` 中完全相同的条目不再生效。相同包括 `-` 排除标记与端口。

### 写法不同的条目 {#hostname-disabled-different}

```yaml
hostname:
  - "api.example.com"
hostname-disabled:
  - "*.example.com"
```

仅被这里的条目覆盖、写法不同的 `hostname` 条目仍生效。

## skip-server-cert-verify {#skip-server-cert-verify}

```yaml
skip-server-cert-verify: true
```

布尔值，可选 `true/false`，默认 `false`。开启后不校验上游服务器证书。

## skip-server-cert-verify-hostname {#skip-server-cert-verify-hostname}

```yaml
skip-server-cert-verify-hostname:
  - "api.example.com"
```

列表，默认为空。当 `skip-server-cert-verify` 关闭时，这里单独列出免校验的主机。

## client-source-address {#client-source-address}

列表，默认为空。

### 空列表 {#client-source-address-empty}

```yaml
client-source-address: []
```

空列表表示全部客户端。

### 来源地址与 CIDR {#client-source-address-cidr}

```yaml
client-source-address:
  - "192.168.1.0/24"
  - "-192.168.1.10"
```

填了以后，只为这些来源地址或 CIDR 的客户端解密。

### TUN 来源 {#client-source-address-tun}

在 TUN 下，本机应用的来源是 TUN 地址。只列其他客户端时，本机流量不会被解密。

## auto-quic-block {#auto-quic-block}

```yaml
auto-quic-block: true
```

布尔值，默认 `true`。

### true {#auto-quic-block-true}

TLS 可以解密、且来源符合 `client-source-address` 时，发往 `hostname` 命中主机与端口的新 UDP 流都会被丢弃。无论载荷是否为 QUIC，客户端改用可解密的 TCP/TLS。

### 无端口的 hostname 条目 {#auto-quic-block-no-port}

无端口的 `hostname` 条目只覆盖 80 与 443 端口。

## h2 {#h2}

```yaml
h2: true
```

布尔值，可选 `true/false`，默认 `false`。开启后对客户端提供 HTTP/2；对服务器始终提供。
