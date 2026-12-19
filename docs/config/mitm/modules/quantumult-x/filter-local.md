# `[filter_local]` {#filter-local}

```text
[filter_local]
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
```

### 行形判定 {#filter-local-forms}

### 省略时 {#filter-local-omitted}

过滤规则行也可以写成裸行，或写在另外两个 `_local` 段内，作用相同。

### 过滤规则行 {#filter-local-filter}

过滤规则行进入规则表，排在配置规则之前，行与行之间保持片段中的顺序，见[过滤规则](filter.md)。

### 重写行与任务行 {#filter-local-other}

段内的重写行进入重写列表，任务行进入 `mitm.script`。

### MITM 键行 {#filter-local-mitm-key}
