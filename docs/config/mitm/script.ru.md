---
description: "Скрипты MITM в Concord: параметры строк скриптов, типы http-request/http-response/rule/dns/cron/event и старые строки."
---

# Скрипты {#script}

```{.yaml linenums="1"}
mitm:
  enable: true
  hostname:
    - "api.example.com"
  script:
    - 'clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js'
```

```javascript
if (!$response.body) {
  $done({});
} else {
  const data = JSON.parse($response.body);
  delete data.ads;
  $done({ body: JSON.stringify(data) });
}
```

Скрипты обрабатывают запросы и ответы. `clean.js` находится в каталоге ресурсов (`mitm/resources/` под домашним каталогом). Когда имя хоста HTTPS находится в списке [`hostname`](hostname.md#hostname) и устройство доверяет CA, скрипт читает расшифрованное содержимое.

## requires-body=true {#intro-requires-body-true}

Скрипт выполняется после того, как придёт полное тело ответа.

## requires-body=false {#intro-requires-body-false}

Скрипт выполняется, когда приходят заголовки ответа. `$response.body` не появляется.

## $done {#intro-done}

```javascript
$done({})
```

`$done(...)` даёт результат выполнения. `$done({})` означает отсутствие изменений, и ответ достигает клиента.

## `clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js` {#script-line-form}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
```

### Имя опущено {#script-line-name-omitted}

Имя можно опустить. Тогда именем служит имя файла скрипта.

### Регистр имён параметров {#script-line-parameter-case}

Имена параметров нечувствительны к регистру.

### Кавычки {#script-line-quotes}

Значения с пробелами заключаются в кавычки.

### Разделение запятыми {#script-line-commas}

```text
clean = type=http-response,pattern=^https://api\.example\.com/.{1,2},script-path=clean.js
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument="region=CN,level=2"
```

### Один параметр несколько раз {#script-line-duplicate-parameters}

Когда один параметр записан несколько раз, действует последний.

- [type](script-type.md)
- [script-path / timeout / argument / argument-json](script-argument.md)
- [pattern / request-head / response-head](script-pattern.md)
- [requires-body / binary-body-mode / full-header-mode / max-size](script-body.md)
- [cronexp / event-name / tag](script-cron-event.md)
- [`http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true`](script-legacy.md)
