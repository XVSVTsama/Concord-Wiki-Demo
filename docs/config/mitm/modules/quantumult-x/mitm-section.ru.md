# Раздел MitM {#mitm}

```text
[mitm]
hostname = *.example.com
skip_validating_cert = true
h2 = true
```

### Форма строки {#mitm-form}

Имена ключей не зависят от регистра.

### Если опущено {#mitm-omitted}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

`hostname`, `skip_validating_cert` и `skip_src_ip` могут также стоять голыми строками; остальные ключи стоят в этом разделе.

### Как `[MITM]` Surge {#mitm-surge}

`[mitm]` действует так же, как `[MITM]` Surge.

### Куда попадают ключи {#mitm-targets}

Его ключи попадают в `mitm.hostname`, `mitm.hostname-disabled`, `mitm.h2`, `mitm.skip-server-cert-verify-hostname` и `mitm.client-source-address`; значения и умолчания — в [Ключах MITM](mitm.md).

### Остальные разделы {#other-sections}

Остальные разделы действуют так же, как в [модулях Surge](../surge/index.md).
