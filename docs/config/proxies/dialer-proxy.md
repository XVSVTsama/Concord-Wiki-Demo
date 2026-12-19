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

`dialer-proxy` 用来指定节点建立底层连接时借道哪个出口，取值为某个[策略组](../proxy-groups/index.md)或[出站代理](../proxies/index.md)的 `name`。

示例里，`ss1` 的实际连接先由 `ss2` 承载。

访问经 ss1 转发时，链路会按如下方式串联：内核先按 ss1 的目标生成封装，再交由 ss2 包装器经 ss2 送达 ss2 服务端，由其转交 ss1 服务端并最终抵达目标。

## 常见实例

### 通过订阅节点中转自己的 VPS 落地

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


### 通过特定 socks 连接订阅节点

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


## 多跳链

要串起多跳代理链，只需在链路中靠后的节点上配置 `dialer-proxy`，让它经由前一跳拨号。

### 链中包含多个 select

若希望链路先经过 `select1`、再经过 `select2`，可把第二跳节点放进 `proxy-provider`，并用 `override` 统一为其中的节点设置 `dialer-proxy`，令其指向第一跳所在的策略组：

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
    注意：`hysteria2` 若启用了 `realm-opts`，就不要再为它配置 `dialer-proxy`，两者无法并用。
