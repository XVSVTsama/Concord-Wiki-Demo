# 规则集 {#ruleset}

`RULE-SET` 将一组规则绑定到同一个策略。载荷可以是 URL、内建 `LAN`/`SYSTEM`、`[Ruleset <name>]` 内联段或模块 `attachments` 中的附件；同名内联规则集跨模块合并为同一集合。

```text
[Ruleset Streaming]
DOMAIN-SUFFIX,netflix.com
DOMAIN-SUFFIX,netflix.net
IP-CIDR,203.0.113.0/24,no-resolve

[Rule]
RULE-SET,Streaming,StreamingProxy
RULE-SET,https://example.com/streaming.list,Proxy
RULE-SET,LAN,DIRECT
```

## 来源顺序 {#sources}

规则集载荷按以下顺序解析：URL；内建 `SYSTEM` 或 `LAN`；`[Ruleset <name>]` 内联段；模块附件。

## 规则集文件 {#file}

外部文件每行一条不带策略的规则，允许注释和行级选项：

```text
# 注释
DOMAIN-SUFFIX,example.com
IP-CIDR,203.0.113.0/24,no-resolve
IP-ASN,13335
```

`FINAL` 与 `MATCH` 不能放入规则集文件。无效行会被跳过并记录警告。

## 选项 {#options}

- `no-resolve`：让集合内规则都不触发 DNS 解析。
- `update-interval=<秒>`：设置 URL 重新下载间隔，键名区分大小写；省略、写负数或写 `0` 时按 0 处理，不自动更新。
- `extended-matching` 会被接受但对规则集无效（集合内域名规则不会因此检查 SNI 或 Host）。

```text
RULE-SET,https://example.com/social.list,Proxy,no-resolve,update-interval=43200
```

内联规则集使用与 `[Rule]` 相同的规则语法，但每行省略策略。
