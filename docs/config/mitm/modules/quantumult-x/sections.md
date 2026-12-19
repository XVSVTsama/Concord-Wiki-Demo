# 段与裸行 {#sections}

### 段头 {#section-header}

```text
[rewrite_local]
```

段名不分大小写，段名两侧的空格不计。

### 空行与注释行 {#empty-and-comment}

空行不产生作用，注释行不产生作用。

### 四种行形 {#four-forms}

```text
hostname = *.example.com
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### 行形决定列表 {#form-decides-list}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
[filter_local]
^https://ads\.example\.com/ url reject-dict
```

行形决定一行落入配置的哪个列表，所在段名不改变行形的作用：`[rewrite_local]` 内的过滤规则行仍进入规则表，`[filter_local]` 内的重写行仍进入对应的重写列表。

### 列表内顺序 {#order-in-list}

## 裸行 {#bare-lines}

### 位置 {#bare-position}

第一个段头之前的每一行是裸行。

### 行形判定 {#bare-forms}

### 省略时 {#bare-omitted}

没有裸行的片段，各行由所在段判定，作用不变。

### 裸行中的 MITM 键 {#bare-mitm-keys}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

见 [MITM 键](mitm.md)。

### 其余行形 {#bare-other-forms}

过滤规则、重写与任务行分别见[过滤规则](filter.md)、[重写](rewrite.md)与[任务](task.md)。

### 合并顺序 {#bare-order}

裸行与段内行进入同一批列表，顺序按行在片段中的位置计，不按位置类别分组。
