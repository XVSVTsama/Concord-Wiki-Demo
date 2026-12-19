---
description: "Параметры скриптов MITM в Concord: script-path, timeout, argument и argument-json."
---

# script-path / timeout / argument / argument-json

## script-path {#script-path}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js
```

Путь файла скрипта, выполняющегося при выполнении строки, обязателен, относительно каталога ресурсов (`mitm/resources/` под домашним каталогом). В строках модулей здесь можно записать удалённый URL, см. [модули](modules/index.md).

## timeout {#timeout}

Время ожидания одного выполнения в секундах, допустима дробная часть, значение положительное, по умолчанию `5` секунд. Выполнения всех типов ограничены этим значением. Типы HTTP, `rule` и `dns` — не более `60` секунд; `cron`, `event` и `generic` — не более `3600` секунд; большее считается как предел, ожидание перед запуском входит в тайм-аут.

#### http-request {#timeout-http-request}

```text
a = type=http-request,pattern=^https://api\.example\.com/,timeout=60,script-path=a.js
```

#### http-response {#timeout-http-response}

```text
a = type=http-response,pattern=^https://api\.example\.com/,timeout=60,script-path=a.js
```

#### rule {#timeout-rule}

```text
pick = type=rule,timeout=60,script-path=pick.js
```

#### dns {#timeout-dns}

```text
resolve = type=dns,timeout=60,script-path=resolve.js
```

#### cron {#timeout-cron}

```text
daily = type=cron,cronexp="0 9 * * *",timeout=3600,script-path=daily.js
```

#### event {#timeout-event}

```text
net = type=event,event-name=network-changed,timeout=3600,script-path=net.js
```

#### generic {#timeout-generic}

```text
a = type=generic,timeout=3600,script-path=a.js
```

## argument {#argument}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument="region=CN,level=2"
```

Строковый аргумент, передаваемый скрипту, скрипт читает его как `$argument`.

## argument-json {#argument-json}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument-json="{\"region\":\"CN\"}"
```

Параметр JSON, передаваемый скрипту и читаемый как `$argument`.

### Тип {#argument-json-types}

Тип `$argument` соответствует JSON: объект, массив, число, логическое значение, строка

### Записан вместе с argument {#argument-json-with-argument}

Когда записан вместе с `argument`, `$argument` берёт значение `argument-json`.

### argument-json=null {#argument-json-null}

При `argument-json=null` `$argument` не появляется.
