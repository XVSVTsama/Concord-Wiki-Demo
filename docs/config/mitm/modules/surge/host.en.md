# Local DNS mapping {#host}

`[Host]` maps domains to IP addresses, aliases, a specified DNS server or a DNS script. IP, alias and `script:` entries merge into the configuration `hosts`; `server:` entries merge into the configuration `dns.nameserver-policy`; the two kinds keep separate entries without overwriting each other. Matching gives exact domains priority over wildcard domains; when the same target is declared repeatedly the later line overwrites the earlier one, module entries take priority over the configuration's own entries, and lines are not matched one by one in module line order.

```text
[Host]
api.example.com = 1.2.3.4, 5.6.7.8
*.dev.example.com = 10.0.0.10
www.example.com = origin.example.com
private.example.com = server:1.1.1.1
dynamic.example.com = script:resolve
```

## IP mapping {#ip}

The value may be one or more IPv4/IPv6 addresses separated by commas; a multiple-element list cannot be mixed with aliases. `lan` may also be the single target, meaning the machine's LAN addresses.

## Wildcards {#wildcard}

Wildcard domains such as `*.example.com` (matching only one level of subdomain, excluding `example.com` itself) and `+.example.com` (matching `example.com` itself and subdomains at any depth) are supported. `*` and `+` must occupy a whole label; `?` is not supported, and forms such as `*example.com` are invalid.

## Alias {#alias}

A value that is another hostname is resolved as an alias; the target name continues to be resolved through the `hosts` table until an IP address is obtained, and a reference cycle causes an error when loading. An alias must be the entire value and cannot be mixed with IPs or `server:` on the same line.

## Specified DNS server {#server}

A value starting with `server:` names a DNS server after `server:` (written as in `[General]`'s `dns-server`: IP, `IP:port`, `system`/`syslib`, encrypted DNS URLs and so on); the entry is written to the configuration `dns.nameserver-policy`, not to `hosts`. `server:` must be the entire value and cannot be combined with other targets.

```text
example.com = server:8.8.8.8
local-device = server:system
```

## DNS script {#script}

`script:<name>` references a declared `dns` script (declared in this module's `[Script]` or in the configuration); the entry is written to the configuration `hosts` and answered by the script of the same name. An undeclared script name removes the entry with a warning.

```text
[Host]
api.example.com = script:resolve
[Script]
resolve = type=dns,script-path=resolve.js
```
