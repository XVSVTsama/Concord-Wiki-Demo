# TUN

```{.yaml linenums="1"}
tun:
  enable: true
  device: utun0
  mtu: 9000
  auto-route: true
  auto-detect-interface: true
  strict-route: true
  dns-hijack:
    - any:53
  route-address:
    - 0.0.0.0/1
    - 128.0.0.0/1
    - "::/1"
    - "8000::/1"
  route-exclude-address:
    - 192.168.0.0/16
    - fc00::/7
  # congestion-controller: cubic # cubic / reno / bbr, default cubic
  # udp-timeout: 300
  # disable-icmp-forwarding: false
  # include-interface: [eth0]
  # exclude-interface: [eth1]
  # include-uid: [0]
  # exclude-uid: [1000]
  # exclude-src-port: [53]
  # exclude-dst-port: [53]
  # auto-redirect: false # Desktop Linux only; redirect TCP automatically, needs auto-route, default false
  # auto-redirect-input-mark: 8227 # 0x2023, 0 uses the default
  # auto-redirect-output-mark: 8228 # 0x2024, 0 uses the default
  # auto-redirect-iproute2-fallback-rule-index: 32768 # 0 uses the default
  # route-address-set: [cn] # ipcidr rule-provider names, nftables mode only
  # route-exclude-address-set: [private] # Excluded ipcidr rule-provider names
  # gso: false # Linux offload is always on; false only logs an info note
```

TUN needs the permissions the platform requires to create the device and modify routes.
ICMP echo is forwarded; only echo replies come back.

## enable

Enable TUN; default `false`.

## device

TUN interface name; assigned by the system by default. On macOS only `utun` followed by a number can be used, such as `utun0`.

## mtu

Maximum transmission unit; default `9000`.

## auto-route

Automatically set up global routes so all traffic is routed into the TUN interface; default `true`.
When enabled, on desktop platforms TUN also becomes the system DNS resolver.

## auto-detect-interface

Automatically select the egress interface; default `true`.

## strict-route

Apply strict routing rules when `auto-route` is enabled; default `false`.

*On Linux*: makes address families not carried by TUN unreachable, preventing address leaks.

*On Windows*: adds firewall rules that permit this process and the TUN interface, and block port 53 on other interfaces; when TUN has no IPv6 address, IPv6 is blocked (neighbor discovery excepted).

*On macOS*: has no effect.

## dns-hijack

DNS hijack list; default `[0.0.0.0:53]`.
Matching connections (UDP and TCP) are handed to the internal [DNS](../dns/index.md) module.

Each entry is `address:port`; `any:53` means port 53 on any address.
A protocol prefix can be included, such as `tcp://any:53`. The prefix does not change the hijack scope; both UDP and TCP are hijacked.

* On macOS / Windows, requests to a LAN DNS server go directly over the LAN interface and do not enter TUN, so `dns-hijack` does not apply to them
* Android Private DNS uses DNS-over-TLS (port 853) and does not go through the port-53 matching of `dns-hijack`

## route-address

When `auto-route` is enabled, route custom subnets instead of the default route. A CIDR list.

## route-exclude-address

When `auto-route` is enabled, exclude custom subnets. A CIDR list.

The legacy spellings `inet4-route-address`, `inet6-route-address`, `inet4-route-exclude-address` and `inet6-route-exclude-address` still work.
Their entries are appended to the corresponding `route-address` / `route-exclude-address` lists.

## auto-redirect

Desktop Linux only, default `false`; requires `auto-route`. When enabled, the kernel redirects TCP the TUN would capture to a listener of this core and then routes it by its original destination, as `Redir` traffic of the TUN inbound; UDP and ICMP stay on the TUN.

nftables is preferred, with rules in the `inet concord` table: kernels that support owned tables (Linux 5.12 and later) remove it with the process, otherwise the next TUN started with `auto-route` on desktop Linux removes it. In nftables mode, OpenWrt fw4 is handled through `/etc/nftables.d/0-concord-auto-redirect.nft` (followed by `fw4 reload`), and Docker gets an accept rule at the head of `DOCKER-USER` (added again whenever Docker rebuilds that chain).

Without nftables, or when the environment variable `DISABLE_NFTABLES` is true, rules are installed with `iptables-restore` as `concord-*` chains; `iptables` and `iptables-restore` must be in `/usr/sbin`, `/usr/bin`, `/sbin`, or `/bin`. `route-address-set` and `route-exclude-address-set` support nftables only. When neither backend is usable or iptables refuses the rules, the TUN starts without redirection, logs a warning, and sets no marks.

iptables rules, the fw4 file, and the Docker accept entries do not go away with the process: they are removed when the TUN stops, and after the core is killed by the next core that runs as root and initializes or starts a TUN with `auto-route` (unless another core's `auto-redirect` is running by then). Until then the rules stay, so in iptables mode redirected TCP and hijacked DNS fail until a core runs again.

A network namespace runs only one `auto-redirect`, whichever backend it uses; while one core holds it, a TUN of another core asking for `auto-redirect` fails to start and changes nothing.

## auto-redirect-input-mark

Input-direction mark, default `0x2023` (8227); `0` uses the default. Effective only in nftables `auto-redirect` with `route-address-set` or `route-exclude-address-set` enabled. Input and output marks must differ after defaults are applied, otherwise the configuration is refused; with address sets, the top-level `routing-mark` must be `0` or equal to the output mark, otherwise the configuration is refused.

## auto-redirect-output-mark

Output-direction mark, default `0x2024` (8228); `0` uses the default. This mark is also set on the core's own connections. Other conditions are as for `auto-redirect-input-mark`.

## auto-redirect-iproute2-fallback-rule-index

iproute2 fallback rule index, default `32768`; `0` uses the default. Used only in nftables mark mode.

## route-address-set

List of `ipcidr` rule-provider names (merged in order); effective only on desktop Linux with `auto-redirect` and nftables. When either this or `route-exclude-address-set` is non-empty, nftables decides capture and marks packets for the TUN, and the TUN's own policy routes no longer decide the capture scope. A name that is not a rule provider refuses the configuration; a provider whose `behavior` is not `ipcidr` contributes no ranges; updates to a provider are applied to the running TUN. When `route-address-set` holds no ranges for an address family, all traffic of that family is redirected.

## route-exclude-address-set

List of `ipcidr` rule-provider names for ranges excluded from redirection; conditions are the same as `route-address-set`, and a non-empty list also selects mark mode.

## congestion-controller

TCP congestion control algorithm inside TUN; one of `cubic/reno/bbr`, default `cubic`.

## udp-timeout

UDP NAT expiry time in seconds; default `300`.

## disable-icmp-forwarding

Disable ICMP forwarding; default `false`.

## gso

On Linux, offload is always used whenever the device supports it, regardless of `gso`; setting `gso: false` only logs an `info` note saying offload remains on. Other platforms have no offload.

## include-interface

Restricts which interfaces are routed. Unrestricted by default; Linux only, and requires `auto-route`.

## exclude-interface

Excludes interfaces from routing. Unrestricted by default; ignored when `include-interface` is non-empty; Linux only, and requires `auto-route`.

## include-uid

Routes only the listed users' traffic. Unrestricted by default; supported only on Linux and requires `auto-route`.

## exclude-uid

Excludes the listed users. Unrestricted by default; supported only on Linux and requires `auto-route`.

## exclude-src-port

Excludes traffic from TUN routing by source port. A list of port numbers, unrestricted by default; Linux only, and requires `auto-route`.

## exclude-dst-port

Excludes traffic from TUN routing by destination port. A list of port numbers, unrestricted by default; Linux only, and requires `auto-route`.
