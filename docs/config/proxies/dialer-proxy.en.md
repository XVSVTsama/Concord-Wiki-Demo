# dialer-proxy

```{.yaml linenums="1"}
proxies:
- name: "ss1"
  dialer-proxy: dialer
  # ... 其余节点字段

- name: "ss2"
  # ... 其余节点字段

proxy-groups:
- name: dialer
  type: select
  proxies:
  - ss2

rules:
  - MATCH,ss1
```

`dialer-proxy` specifies which egress a node uses when establishing its underlying connection; the value is the `name` of a [proxy group](../proxy-groups/index.md) or [outbound proxy](../proxies/index.md).

In the example, the actual connection of `ss1` is first carried by `ss2`.

When traffic is forwarded through ss1, the chain is linked as follows: the core first generates the encapsulation for ss1's destination, then hands it to the ss2 wrapper to deliver via ss2 to the ss2 server, which forwards it to the ss1 server and finally to the destination.

## Common Examples

### Relaying your own VPS exit through a subscription node

```{.yaml linenums="1"}
proxies:
- name: "ss1"
  dialer-proxy: dialer
  # ... 其余节点字段

proxy-providers:
  provider1:
    type: http
    url: "http://test.com"

proxy-groups:
- name: dialer
  type: select
  use:
  - provider1

rules:
  - MATCH,ss1
```


### Connecting to subscription nodes through a specific socks proxy

```{.yaml linenums="1"}
proxies:
- { name: "socks1", type: "socks5", server: server, port: 1080 }

proxy-providers:
  provider1:
    type: http
    url: "http://test.com"
    override:
      dialer-proxy: socks1

proxy-groups:
- name: select1
  type: select
  use:
  - provider1

rules:
  - MATCH,select1
```


## Multi-hop Chains

To build a multi-hop proxy chain, configure `dialer-proxy` on a later node in the chain so that it dials through the previous hop.

### Chain with Multiple select Groups

If you want the chain to pass through `select1` first and then `select2`, put the second-hop nodes into a `proxy-provider` and use `override` to set `dialer-proxy` for all of them at once, pointing to the proxy group that contains the first hop:

```{.yaml linenums="1"}
proxies:
  - { name: "proxy1", type: "socks5", server: server, port: 1080 }
  - { name: "proxy2", type: "socks5", server: server, port: 1080 }
proxy-groups:
  - { name: "select1", type: select, proxies: ["proxy1", "proxy2"] }
  - { name: "select2", type: select, use: ["provider1"] }
proxy-providers:
  provider1:
    type: inline
    override:
      dialer-proxy: select1
    payload:
      - { name: "proxy3", type: "socks5", server: server, port: 1080 }
      - { name: "proxy4", type: "socks5", server: server, port: 1080 }
rules:
  - MATCH,select2
```

!!! note
    Note: if `hysteria2` has `realm-opts` enabled, do not configure `dialer-proxy` for it; the two cannot be used together.
