# General configuration aliases and differences {#general-aliases}

The `[General]` section in a plugin appends Loon general settings. Concord also provides unified configuration aliases for some Loon fields and decides list insertion position by the markers below; fields that do not appear leave the current configuration unchanged.

### %INSERT% {#insert}

```text
real-ip = %INSERT% *.example.com
```

`%INSERT%` entries sit before the corresponding configuration list.

### %APPEND% {#append}

```text
real-ip = %APPEND% *.example.com
```

`%APPEND%` entries sit after the corresponding configuration list.

### No marker {#no-marker}

```text
real-ip = *.example.com
```

A list without a marker sits after the corresponding configuration list.

### doh-server {#doh-server}

```text
doh-server = https://dns.example.com/dns-query
doh-server = h3://dns.example.com/dns-query
```

`doh-server` is the same as `encrypted-dns-server`, and the entries go into `dns.nameserver`; `h3://…` is the form for an HTTP/3 DoH server and enters as an `https` entry with `h3=true`.

### doh3-server {#doh3-server}

```text
doh3-server = h3://dns.example.com/dns-query
```

`doh3-server` is the same as `doh-server`, and the entries go into `dns.nameserver`.

### doq-server {#doq-server}

```text
doq-server = quic://dns.example.com
```

`doq-server` is the same as `encrypted-dns-server`, and the entries go into `dns.nameserver`; `quic://…` is a DNS over QUIC server.

### bypass-tun {#bypass-tun}

```text
bypass-tun = 192.168.0.0/16
```

`bypass-tun` is the same as `tun-excluded-routes`, and the entries go into `tun.route-exclude-address`; a single IP counts as one route for that host.

### include-tun {#include-tun}

```text
include-tun = 10.0.0.0/8
```

`include-tun` is the same as `tun-included-routes`, and the entries go into `tun.route-address`; a single IP counts as one route for that host, and the entries sit after the corresponding configuration list regardless of marker.

### real-ip {#real-ip}

```text
real-ip = *.example.com
```

`real-ip` is the same as `always-real-ip`, and the entries go into `dns.fake-ip-filter`; a matching domain returns a real IP.

### dns-server {#dns-server}

```text
dns-server = 223.5.5.5, system
doh-server = https://dns.example.com/dns-query
```

The value of `dns-server` is a list of plain DNS servers; given together with encrypted DNS (`encrypted-dns-server` or an alias), both are in `dns.nameserver`, without a marker the `dns-server` entries sit before the encrypted DNS entries and both sit after the configuration's own entries, and given only one of them, `dns.nameserver` holds that key's servers.
