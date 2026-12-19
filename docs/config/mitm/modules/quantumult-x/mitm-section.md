# MitM 段 {#mitm}

```text
[mitm]
hostname = *.example.com
skip_validating_cert = true
h2 = true
```

### 行形 {#mitm-form}

键名不分大小写。

### 省略时 {#mitm-omitted}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

`hostname`、`skip_validating_cert` 与 `skip_src_ip` 也可以写成裸行，其余键位于本段内。

### 同 Surge `[MITM]` {#mitm-surge}

`[mitm]` 的作用同 Surge 的 `[MITM]`。

### 落入位置 {#mitm-targets}

各键落入 `mitm.hostname`、`mitm.hostname-disabled`、`mitm.h2`、`mitm.skip-server-cert-verify-hostname`、`mitm.client-source-address`；取值与默认见 [MITM 键](mitm.md)。

### 其他段 {#other-sections}

其他段的作用同 [Surge 模块](../surge/index.md)。
