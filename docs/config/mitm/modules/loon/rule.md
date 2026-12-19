# 规则 {#rule-remote-rule}

Loon 规则用于选择请求使用的策略。策略名可以为 `DIRECT`、`REJECT` 系列或任意名称，未指定策略时默认 `DIRECT`；具名策略经 `module-policy` 映射，未映射时对应同名出站。插件规则排在配置自身规则之前，按列表顺序匹配；域名目标先匹配域名规则，未命中时再解析 DNS 并匹配 IP 规则。

### DOMAIN-SUFFIX,example.com,no-resolve {#payload-form}

```text
DOMAIN-SUFFIX,example.com,no-resolve
DOMAIN-SUFFIX,example.com
```

第三段写选项或留空。

### https://cdn.test/rules.txt,Proxy {#url-form}

```text
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
```

引用一个远程规则集；同行的 `tag` 不生效。

### DIRECT {#direct}

```text
DOMAIN-SUFFIX,example.com
https://cdn.test/rules.txt
```

策略省略时，策略为 `DIRECT`。

### update-interval {#update-interval}

```text
https://cdn.test/rules.txt,Proxy,update-interval=86400
https://cdn.test/rules.txt,Proxy,update-interval=-1
https://cdn.test/rules.txt,Proxy,no-resolve
```

`update-interval` 是更新间隔秒数，负数时不更新，省略时为宿主缺省；同行的 `no-resolve` 表示命中时不触发 DNS 解析。
