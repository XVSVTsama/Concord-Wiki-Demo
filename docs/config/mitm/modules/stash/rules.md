# 规则 {#rules}

`rules` 每项一行规则，使用 Stash 的规则类型和策略格式；省略时无规则并入。规则按列表顺序匹配：

```yaml
rules:
  - DOMAIN-SUFFIX,ads.example.com,REJECT
  - RULE-SET,extra,DIRECT
```

规则排在配置自身规则之前，按列表顺序逐条匹配；省略策略列时默认为 `DIRECT`。`FINAL`、`MATCH` 和设备专用规则会被拒绝。常用类型包括 `DOMAIN`、`DOMAIN-SUFFIX`、`DOMAIN-KEYWORD`、`IP-CIDR`、`GEOIP`、`RULE-SET`、`NETWORK`、`PROTOCOL` 和 `DST-PORT`；策略是 `DIRECT`、`REJECT` 或配置中的出站名。

## `RULE-SET,extra,DIRECT` {#rule-set}

载荷可以是 [`rule-providers`](rule-providers.md#rule-providers) 中声明的规则集名、URL、`LAN`、`SYSTEM` 或附件文件，策略决定命中该集的连接的出站。
