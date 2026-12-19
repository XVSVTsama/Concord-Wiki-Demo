---
description: "Concord MITM: hostname, hostname-disabled, skip-server-cert-verify, skip-server-cert-verify-hostname, client-source-address, auto-quic-block, and h2."
---

# hostname

## hostname {#hostname}

```{.yaml linenums="1"}
mitm:
  hostname:
    - "-ads.example.com"
    - "*.example.com"
```

The list of hosts to decrypt, empty by default. HTTPS hosts not written here are not decrypted. The first matching entry wins in list order; an exclusion placed after a broader rule may not take effect.

### `*.example.com, api.example.com` {#hostname-语法}

```yaml
hostname:
  - "*.example.com, api.example.com"
  - "API.EXAMPLE.COM"
```

Entries differing only in case are equivalent. Token entries carry no port.

#### - {#hostname-exclude}

```yaml
- "-ads.example.com"
```

Exclusion.

#### :8443 {#hostname-port}

```yaml
- "api.example.com:8443"
- "[fd7a::1]:8443"
```

Restricts the entry to that port.

#### &lt;ip-address&gt; {#hostname-ip-address}

```yaml
- "<ip-address>"
- "-<ip-address>"
```

`<ip-address>` means servers connected to directly by IP address, with no SNI name.

#### &lt;ipv4-address&gt; {#hostname-ipv4-address}

```yaml
- "<ipv4-address>"
- "-<ipv4-address>"
```

`<ipv4-address>` means servers connected to directly by IPv4 address, with no SNI name.

#### &lt;ipv6-address&gt; {#hostname-ipv6-address}

```yaml
- "<ipv6-address>"
- "-<ipv6-address>"
```

`<ipv6-address>` means servers connected to directly by IPv6 address, with no SNI name.

#### &lt;simple-hostname&gt; {#hostname-simple-hostname}

```yaml
- "<simple-hostname>"
- "-<simple-hostname>"
```

`<simple-hostname>` means a name without a dot.

#### api.example.com. {#hostname-trailing-dot}

```yaml
- "api.example.com."
- "api.example.com"
```

Equivalent to no trailing `.`.

#### fd7a::1 {#hostname-bare-ipv6}

```yaml
- "fd7a::1"
- "[fd7a::1]:8443"
```

Does not restrict the port.

## hostname-disabled {#hostname-disabled}

A list, empty by default.

### Entries identical to hostname {#hostname-disabled-identical}

```yaml
hostname:
  - "*.example.com"
hostname-disabled:
  - "*.example.com"
```

Entries identical to an entry in `hostname` no longer take effect. Identity includes the `-` exclusion marker and port.

### Entries written differently {#hostname-disabled-different}

```yaml
hostname:
  - "api.example.com"
hostname-disabled:
  - "*.example.com"
```

`hostname` entries that differ in writing and are only covered by an entry here still take effect.

## skip-server-cert-verify {#skip-server-cert-verify}

```yaml
skip-server-cert-verify: true
```

A boolean, `true/false`, default `false`. When on, upstream server certificates are not verified.

## skip-server-cert-verify-hostname {#skip-server-cert-verify-hostname}

```yaml
skip-server-cert-verify-hostname:
  - "api.example.com"
```

A list, empty by default. When `skip-server-cert-verify` is off, this lists hosts individually exempted from verification.

## client-source-address {#client-source-address}

A list, empty by default.

### Empty list {#client-source-address-empty}

```yaml
client-source-address: []
```

An empty list means all clients.

### Source addresses and CIDRs {#client-source-address-cidr}

```yaml
client-source-address:
  - "192.168.1.0/24"
  - "-192.168.1.10"
```

Once filled in, only clients from these source addresses or CIDRs are decrypted for.

### TUN source {#client-source-address-tun}

Under TUN, local applications have the TUN address as their source. When only other clients are listed, local traffic is not decrypted.

## auto-quic-block {#auto-quic-block}

```yaml
auto-quic-block: true
```

A boolean, default `true`.

### true {#auto-quic-block-true}

When TLS can be decrypted and the source satisfies `client-source-address`, all new UDP flows to the hosts and ports matched by `hostname` are dropped. Whether or not the payload is QUIC, clients then use decryptable TCP/TLS.

### hostname entries without a port {#auto-quic-block-no-port}

When matched by the connection target address, `hostname` entries without a port cover only ports 80 and 443; when matched by sniffing or the ClientHello SNI, bare entries can match any port.

## h2 {#h2}

```yaml
h2: true
```

A boolean, `true/false`, default `false`. When on, HTTP/2 is offered to clients; it is always offered to servers.
