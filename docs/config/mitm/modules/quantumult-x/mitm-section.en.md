# MitM section {#mitm}

```text
[mitm]
hostname = *.example.com
skip_validating_cert = true
h2 = true
```

### Line form {#mitm-form}

Key names are case-insensitive.

### When omitted {#mitm-omitted}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

`hostname`, `skip_validating_cert`, and `skip_src_ip` may also sit as bare lines; the other keys sit in this section.

### As Surge `[MITM]` {#mitm-surge}

`[mitm]` has the same effect as Surge's `[MITM]`.

### Where the keys land {#mitm-targets}

Its keys land in `mitm.hostname`, `mitm.hostname-disabled`, `mitm.h2`, `mitm.skip-server-cert-verify-hostname`, and `mitm.client-source-address`; values and defaults are in [MITM keys](mitm.md).

### Other sections {#other-sections}

Other sections have the same effect as in [Surge modules](../surge/index.md).
