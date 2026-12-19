# 远程规则集 {#remote-rule}

插件规则的策略名可以为 `DIRECT`、`REJECT` 系列或任意名称，未指定时默认 `DIRECT`；具名策略经 `module-policy` 映射，未映射时对应同名出站。以下 URL 规则集参数是 Concord 模块接受的输入格式。

### URL {#url}

```text
https://cdn.test/rules.txt,Proxy,tag=示例
```

URL 是规则集地址，必填。

### policy {#policy}

```text
https://cdn.test/rules.txt,policy=Proxy
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
https://cdn.test/rules.txt,Proxy,policy=DIRECT
```

`policy` 是该远程规则集的策略，值是策略名，集内规则命中时使用该策略；位置参数只在 URL 之后的第一段成立，`policy=` 可写在 URL 之后的任一段、写在位置参数之后时以 `policy=` 的值为准，省略时策略为 `DIRECT`。

### tag {#tag}

```text
https://cdn.test/rules.txt,Proxy,tag=示例
```

`tag` 会被忽略；远程规则集名称由 URL 计算哈希生成。与 `policy`、`enabled` 的先后不限。

### enabled {#enabled}

```text
https://cdn.test/rules.txt,Proxy,enabled=false
https://cdn.test/rules.txt,Proxy,ENABLED=FALSE
```

`enabled` 决定该行是否启用，`enabled=false` 的行不启用、规则集不进入规则，省略时启用；名称与 `false` 不区分大小写。
