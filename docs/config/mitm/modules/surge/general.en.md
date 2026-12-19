# General settings {#general}

`[General]` holds global settings such as DNS, proxy bypass and Surge VIF. Key names are case-insensitive; keys not written keep the configuration's existing values.

```text
[General]
dns-server = 223.5.5.5, system
encrypted-dns-server = https://dns.example/dns-query
skip-proxy = localhost, *.local
always-real-ip = *.example.com
tun-excluded-routes = 192.168.0.0/16
tun-included-routes = 10.0.0.0/8
```

In a module, list values may use `%INSERT%` to go before the configuration list and `%APPEND%` to go after it; without a marker they replace that list. `force-http-engine-hosts` and `tun-included-routes` are exceptions: markers do not change their position and entries accumulate in line order.

## DNS {#dns}

### `dns-server`

A comma-separated list of ordinary DNS servers, written as in `encrypted-dns-server`: IPs, `IP:port`, bare `system`/`syslib`, `udp://`, `tcp://`, `tls://`, `https://`, `http://`, `quic://`, `dhcp://`, `rcode://` or `h3://` forms. Addresses with a scheme must have a non-empty part after `://`; for system DNS write bare `system`/`syslib` (converted internally to `system://`).

```text
dns-server = 223.5.5.5, 223.5.5.5:5353, system, https://dns.example/dns-query
```

When only this key is configured, entries enter the configuration `dns.nameserver` by their marker. When `encrypted-dns-server` is also configured, `dns.nameserver` takes only the latter's entries; this key's plain-IP and `system`/`syslib` entries enter the configuration `dns.default-nameserver`, URL forms do not enter that list, and lists not written remain unchanged.

### `encrypted-dns-server`

A list of encrypted DNS URLs, written as `dns-server`, supporting `https://`, `h3://`, `quic://`, `tls://`, `tcp://` and similar forms.

```text
encrypted-dns-server = https://dns.example/dns-query
```

When `dns-server` is also configured, `dns.nameserver` takes only this key's entries.

## Common network keys {#network}

| Key | Effect |
| --- | --- |
| `skip-proxy` | Bypass domains, addresses or CIDRs for the system proxy, written to `bypass-domain` |
| `always-real-ip` | Returns the real IP for matched hosts instead of a fake IP, written to `dns.fake-ip-filter` |
| `tun-excluded-routes` | Excludes IPv4/IPv6 CIDRs from routes, written to `route-exclude-address` |
| `tun-included-routes` | Adds IPv4/IPv6 CIDRs to routes, written to `route-address` |
| `force-http-engine-hosts` | Parsed into the module view's `force-http-hostname` list for the host to inspect and decide; the core does not apply it at runtime |

```text
[General]
skip-proxy = %INSERT% localhost, *.local
always-real-ip = %APPEND% *.example.com
force-http-engine-hosts = api.example.com:8080
```

`skip-proxy` is a system proxy bypass setting and is not equivalent to making rules connect directly. `tun-included-routes` and `tun-excluded-routes` affect only VIF traffic.
