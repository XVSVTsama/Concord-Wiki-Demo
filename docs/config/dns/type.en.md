# DNS Types

The values of `nameserver`, `fallback`, `default-nameserver`, `proxy-server-nameserver`, `direct-nameserver`, and each policy can all use the types below. Parameters can be appended after the address with `#`; see [additional parameters](./index.md#additional-params). `default-nameserver` is the exception: each entry's host must be a pure IP, or `system`/`system://`.

## UDP

A bare IP, a bare domain, or `udp://` all mean a UDP query; the default port is 53. A bare domain may carry a port; an IPv6 address with a port must be wrapped in `[]`.

```{.yaml linenums="1"}
- 223.5.5.5
- dns.example.com
- udp://223.5.5.5
- udp://223.5.5.5:5353
- 2001:4860:4860::8888
- dns.example.com:5353
- udp://[2001:4860:4860::8888]:5353
```

## TCP

Default port 53.

```{.yaml linenums="1"}
- tcp://8.8.8.8
- tcp://8.8.8.8:5353
```

## DNS over TLS

DNS over TLS uses `tls://` and defaults to port 853.

```{.yaml linenums="1"}
- tls://1.1.1.1
- tls://dns.example.com:853
```

## DNS over HTTPS

DNS over HTTPS defaults to port 443. It requests the path in the HTTPS URL, or `/` when no path is specified.

```{.yaml linenums="1"}
- https://doh.pub/dns-query
```

## DNS over HTTP

Plaintext DNS over HTTP uses port 80 by default; requests follow the HTTP URL path and use `/` if the path is omitted.

```{.yaml linenums="1"}
- http://dns.example.com/dns-query
```

## DNS over QUIC

DNS over QUIC uses `quic://`; when no port is specified, it connects to port 853.

```{.yaml linenums="1"}
- quic://dns.adguard.com:784
```

## system

Use the system DNS resolution.

On Linux, when systemd-resolved forwards its stub to this core's TUN, `system://` asks the upstream servers listed in `/run/systemd/resolve/resolv.conf` without the TUN's own addresses; these lookups do not follow systemd-resolved's per-link routing domains or DNS over TLS, and changes to its servers are seen at the next network change or within 5 minutes. Only when the system DNS is solely the TUN's own servers does it fall back to `default-nameserver`.

```{.yaml linenums="1"}
- system://
- system
```

## dhcp

Resolved through the system DNS; the interface name after `dhcp://` does not bind an interface.

```{.yaml linenums="1"}
- dhcp://system
- dhcp://en0
```

## rcode

Returns the specified response code directly, without issuing a query. If a list contains any `rcode://`, that response code is returned immediately without waiting for other servers.

```{.yaml linenums="1"}
- rcode://success            # no error
- rcode://format_error       # format error
- rcode://server_failure     # server failure
- rcode://name_error         # domain does not exist
- rcode://not_implemented    # not implemented
- rcode://refused            # query refused
```
