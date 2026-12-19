# Ключи MITM {#mitm-keys}

### Форма ключа {#key-form}

```text
hostname = *.example.com
```

Имена ключей не зависят от регистра.

### Голые строки или раздел `[mitm]` {#bare-or-mitm}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

`hostname`, `skip_validating_cert` и `skip_src_ip` стоят голыми строками или в разделе `[mitm]`.

### Внутри раздела `[mitm]` {#in-mitm-section}

### Опущенный ключ {#omitted-key}

Опущенный ключ оставляет соответствующую настройку профиля без изменений.

## `hostname` {#hostname}

```text
hostname = *.example.com, api.example.org, -ads.example.com
hostname = api.example.org:8443
```

### Список хостов {#hostname-list}

Синтаксис записей — как в [`hostname`](../../hostname.md#hostname) профиля.

### Подстановки `*` и `?` {#hostname-wildcard}

```text
hostname = *.example.com
hostname = api?.example.org
```

### Префикс `-` {#hostname-exclude}

```text
hostname = *.example.com, -ads.example.com
```

Префикс `-` исключает запись.

### `api.example.org:8443` {#hostname-port}

```text
hostname = api.example.org:8443
```

Расшифровывается только порт 8443 у `api.example.org`.

### По умолчанию {#hostname-default}

По умолчанию пусто; фрагмент не добавляет хостов для расшифровки.

### `mitm.hostname` {#hostname-target}

Записи попадают в `mitm.hostname` и объединяются с собственными записями профиля; записанные здесь хосты HTTPS расшифровываются.

### Метки позиции объединения {#hostname-marks}

Метка `%INSERT%` или `%APPEND%` в начале значения определяет место записей в объединённом списке; см. два раздела ниже.

### Несколько строк {#hostname-accumulate}

Записи нескольких строк `hostname` накапливаются в порядке строк.

### Диапазон освобождённых хостов {#hostname-verify-range}

Записи этого ключа — также диапазон хостов, которые `skip_validating_cert` и `skip-server-cert-verify` освобождают от проверки.

### `%INSERT%` {#insert}

```text
hostname = %INSERT% *.example.com
```

Записи `%INSERT%` стоят после `hostname` профиля и перед добавленными строками других модулей.

### `%APPEND%` {#append}

```text
hostname = %APPEND% *.example.com
```

Записи `%APPEND%` или без метки стоят после `hostname` профиля и всех строк `%INSERT%`.

## `skip_validating_cert` {#skip-validating-cert}

```text
skip_validating_cert = true
```

### `true` {#skip-validating-cert-true}

Для `skip_validating_cert` `true` без учёта регистра освобождает от проверки; любое другое значение — нет.

### По умолчанию {#skip-validating-cert-default}

По умолчанию проверка остаётся включённой; сертификаты серверов проверяются по настройкам профиля.

### Освобождённые хосты {#skip-validating-cert-hosts}

При `true` хосты, совпадающие с записями `hostname` этого фрагмента, кроме записей-исключений и записей из одних `*`, попадают в `mitm.skip-server-cert-verify-hostname`; сертификаты серверов этих хостов не проверяются.

### Запись из одних `*` {#skip-validating-cert-star}

Запись `*` сама по себе освобождённых хостов не даёт.

### Тот же переключатель, что `skip-server-cert-verify` {#skip-validating-cert-switch}

Это тот же переключатель, что и `skip-server-cert-verify`; `true` в любом из ключей освобождает, а другое значение в другом ключе этого не отменяет.

## `skip_src_ip` {#skip-src-ip}

```text
skip_src_ip = 192.168.1.10, 192.168.1.11
```

### Список IP {#skip-src-ip-list}

Пустые записи не учитываются.

### По умолчанию {#skip-src-ip-default}

По умолчанию пусто; этот ключ никого не исключает по источнику.

### `mitm.client-source-address` {#skip-src-ip-target}

Каждый перечисленный адрес попадает в `mitm.client-source-address` как запись-исключение с `-`; он объединяется с записями ключа `client-source-address` в порядке строк.

### Перечисленные источники {#skip-src-ip-sources}

Клиенты с перечисленного адреса не расшифровываются; остальные источники оцениваются как в `client-source-address`.

## `hostname-disabled` {#hostname-disabled}

```text
[mitm]
hostname-disabled = ads.example.com
```

### Список хостов {#hostname-disabled-list}

Синтаксис записей — как в `hostname`.

### По умолчанию {#hostname-disabled-default}

По умолчанию пусто; ни одна запись не отключается.

### `mitm.hostname-disabled` {#hostname-disabled-target}

Записи попадают в `mitm.hostname-disabled`, после соответствующего списка профиля; начальная метка `%APPEND%` или `%INSERT%` их позицию не меняет.

### Полностью совпадающая запись {#hostname-disabled-identical}

```text
hostname = ads.example.com
hostname-disabled = ads.example.com
```

В объединённом `hostname` запись, полностью совпадающая с записью здесь, больше не действует; полное совпадение включает метку исключения `-` и порт.

### Лишь покрытая запись {#hostname-disabled-covered}

Запись `hostname`, лишь покрытая записью здесь, но записанная иначе, по-прежнему действует.

### Несколько строк {#hostname-disabled-accumulate}

Записи нескольких строк этого ключа накапливаются в порядке строк.

## `h2` {#h2}

```text
[mitm]
h2 = true
```

### `true` {#h2-true}

`true` без учёта регистра включает; любое другое значение — нет.

### По умолчанию {#h2-default}

По умолчанию фрагмент не включает; `mitm.h2` сохраняет настройку профиля.

### `mitm.h2` {#h2-target}

При `true` значение попадает в `mitm.h2`, и клиентам предлагается HTTP/2; серверам HTTP/2 предлагается всегда.

### Не выключает `h2` профиля {#h2-no-off}

Этот ключ решает только, включает ли фрагмент; уже включённый в профиле `h2` он не выключает.

## `skip-server-cert-verify` {#skip-server-cert-verify}

```text
[mitm]
skip-server-cert-verify = true
```

### `true` {#skip-server-cert-verify-true}

Для `skip-server-cert-verify` `true` без учёта регистра освобождает от проверки; любое другое значение — нет.

### По умолчанию {#skip-server-cert-verify-default}

### Освобождённые хосты {#skip-server-cert-verify-hosts}

### Тот же переключатель, что `skip_validating_cert` {#skip-server-cert-verify-switch}

Тот же эффект и тот же переключатель, что и `skip_validating_cert`; `true` в любом из двух ключей освобождает; другое значение в другом этого не отменяет.

## `client-source-address` {#client-source-address}

```text
[mitm]
client-source-address = 192.168.1.0/24, -192.168.1.10
```

### Список источников {#client-source-address-list}

Значение — список адресов источников или CIDR через запятую; префикс `-` исключает.

### По умолчанию {#client-source-address-default}

По умолчанию пусто; расшифровываться могут клиенты со всех источников.

### `mitm.client-source-address` {#client-source-address-target}

Записи попадают в `mitm.client-source-address`, после соответствующего списка профиля; начальная метка `%APPEND%` или `%INSERT%` их позицию не меняет.

### Строка с пустым значением {#client-source-address-empty}

Строка с пустым значением записей не добавляет.

### Непустой список {#client-source-address-nonempty}

Когда список непуст, расшифровываются только клиенты с совпавшего источника; источники, совпадающие с записью `-`, — нет.

### Объединение с `skip_src_ip` {#client-source-address-merge}
