# `[rewrite_local]` {#rewrite-local}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
host-suffix, ads.example.com, reject
```

### 行形判定 {#rewrite-local-forms}

### 省略时 {#rewrite-local-omitted}

重写行也可以写成裸行，或写在另外两个 `_local` 段内，作用相同。

### 段名不限定行形 {#rewrite-local-name}

### 过滤规则行 {#rewrite-local-filter}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

过滤规则行进入规则表，位置排在配置规则之前。

### 重写行 {#rewrite-local-rewrite}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
```

URL 重写进入 `mitm.url-rewrite`；头部重写、正文重写、Map Local 与脚本分别进入 `mitm.header-rewrite`、`mitm.body-rewrite`、`mitm.map-local`、`mitm.script`。

### MITM 键行 {#rewrite-local-mitm-key}
