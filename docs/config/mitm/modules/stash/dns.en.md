# DNS service {#dns}

```yaml
dns:
  nameserver:
    - 1.1.1.1
  fake-ip-filter:
    - "*.example.com"
  nameserver-policy:
    example.com: 8.8.8.8
```

Undeclared keys do not override the existing configuration.

## Server addresses {#server-forms}

Server addresses support system DNS, UDP, TCP, TLS, HTTPS, HTTP/3, QUIC, DHCP and local response codes:

```yaml
dns:
  nameserver:
    - 1.1.1.1
    - 1.1.1.1:5353
    - "[2606:4700:4700::1111]"
    - system
    - syslib
    - udp://1.1.1.1
    - tcp://1.1.1.1
    - tls://dns.example.com
    - https://dns.example.com/dns-query
    - http://dns.example.com/dns-query
    - quic://dns.example.com
    - dhcp://eth0
    - rcode://success
    - h3://dns.example.com/dns-query
```

Addresses with a scheme must have a non-empty parameter after `://`, such as `dhcp://eth0` or `rcode://success`; do not write empty `system://`, `dhcp://` or `rcode://`. Bare `system` / `syslib` is converted to the internal `system://`. A `dhcp://` address is treated as system DNS: it does not start a DHCP client and does not bind the named interface. An `h3://` address is treated as HTTPS: `#h3=true` is appended when the URL has no fragment, and `&h3=true` when it already has one. `rcode://<code>` returns a DNS response code directly and can be used to intercept domains in `nameserver-policy`.

## List order {#list-order}

For the three list keys (`nameserver`, `default-nameserver`, `fake-ip-filter`), the order relative to the configuration's corresponding list is decided by a trailing comment marker on the key line; the order within the list is the written order:

```yaml
dns:
  nameserver: #!append
    - 1.1.1.1
```

Without a marker, this list comes first and the configuration's list after; with `#!append`, the configuration's list comes first and this list after; with `#!replace`, only this list remains. `nameserver-policy` does not carry this marker semantics.

## nameserver {#nameserver}

```yaml
dns:
  nameserver:
    - 1.1.1.1
    - https://dns.example.com/dns-query
```

Type: server list or single value; when omitted the configuration's `dns.nameserver` is unchanged. Enters the configuration's `dns.nameserver`, with order decided by the key-line marker as above.

## default-nameserver {#default-nameserver}

```yaml
dns:
  default-nameserver:
    - 223.5.5.5
```

Type: server list or single value; when omitted the configuration's `dns.default-nameserver` is unchanged. Enters the configuration's `dns.default-nameserver`, the default server list used to resolve the domain names of other DNS servers. The final list must not be empty, each entry must be a bare IP, and `system` is allowed as an exception; marker and order semantics are as for `nameserver`.

## fake-ip-filter {#fake-ip-filter}

```yaml
dns:
  fake-ip-filter:
    - "*.example.com"
```

Type: list or single value, each item one domain matcher; when omitted the configuration's `dns.fake-ip-filter` is unchanged. Enters the configuration's `dns.fake-ip-filter`, each item entering the list as written, with marker and order semantics as for `nameserver`. Items may use `geosite:` and `rule-set:` prefixes, and comma-separated values expand into multiple entries. The address type after a match depends on the existing `fake-ip-filter-mode`: blacklist uses real-IP, whitelist uses fake-IP, and rule is decided by the rule action; this module only modifies the list and does not set the mode.

## nameserver-policy {#nameserver-policy}

```yaml
dns:
  nameserver-policy:
    example.com: 8.8.8.8
    internal.example.com:
      - 10.0.0.53
      - 10.0.0.54
```

Type: mapping; keys may be exact domains, wildcard domains, `geosite:` or `rule-set:`; the value is one DNS server or a server list. Multiple servers are queried concurrently and the first successful result is adopted; one key may list several sets separated by commas.
