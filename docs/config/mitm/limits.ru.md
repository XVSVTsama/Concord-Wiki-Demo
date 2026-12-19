---
description: "MITM в Concord: limits."
---

# limits {#limits}

```{.yaml linenums="1"}
mitm:
  limits:
    script-concurrency: 4
    max-body-size: 10485760
    max-sessions: 0
```

Сопоставление, по умолчанию пусто; его поля — пределы ресурсов MITM. Значения по умолчанию одинаковы на всех платформах.

### Положительные значения {#limits-positive}

Положительные поля перекрывают значения по умолчанию.

### Ноль или отрицательные значения {#limits-non-positive}

Ноль или отрицательные значения сохраняют значения по умолчанию.

### Фиксированные пределы скриптов {#limits-script-fixed}

#### $persistentStore {#limits-persistent-store}

```javascript
$persistentStore.write(value, key)
```

Общий предел 8 MiB. Предел одного значения 4 MiB.

#### console.log {#limits-console-log}

```javascript
console.log(message)
```

Для ручных запусков сохраняется не более 200 строк.

#### $httpClient {#limits-http-client}

```javascript
$httpClient.get(url, callback)
```

Следует не более чем за 20 перенаправлениями. `timeout` по умолчанию 5 секунд; ниже 300 — в секундах, при 300 и выше — в миллисекундах.

### script-concurrency {#script-concurrency}

```yaml
script-concurrency: 4
```

Верхний предел одновременно выполняющихся скриптов, суммарно для HTTP-скриптов, скриптов задач и хуков. По умолчанию `4`.

### max-body-size {#max-body-size}

```yaml
max-body-size: 10485760
```

Предел обработки тела (байты). По умолчанию `10 MiB`.

### body-buffer {#body-buffer}

```yaml
body-buffer: 83886080
```

Суммарный предел буферизации тел запроса и ответа. Положительное значение меньше `max-body-size` принимается равным `max-body-size`. По умолчанию `80 MiB`. Возвращаемое скриптом тело, отправляемое с сообщением (включая прямой ответ), перед отправкой также учитывается в этом буфере; при нехватке места этот запуск считается неуспешным, сообщение отправляется как есть, а запрос, на который скрипт запроса собирался ответить напрямую, вместо этого отправляется вверх по цепочке.

#### body-buffer не задан {#body-buffer-unset}

Предел равен `2 × script-concurrency × max-body-size`. Он также не меньше `max-body-size`.

### script-memory {#script-memory}

```yaml
script-memory: 503316480
```

Общий предел памяти скриптов. По умолчанию `480 MiB`. Заданное значение должно быть не меньше `script-concurrency`, иначе конфигурация отклоняется.

#### На один параллельный скрипт {#script-memory-per-script}

Предел каждого параллельного скрипта равен общему, делённому на `script-concurrency`.

#### script-memory не задан {#script-memory-unset}

Предел равен `12 × script-concurrency × max-body-size`.

### capture-entries {#capture-entries}

```yaml
capture-entries: 2000
```

Верхний предел сохраняемых записей захвата HTTP. По умолчанию `2000`.

### capture-bytes {#capture-bytes}

```yaml
capture-bytes: 67108864
```

Верхний предел байтов захваченных тел. По умолчанию `64 MiB`.

### certificate-cache {#certificate-cache}

```yaml
certificate-cache: 1024
```

Верхний предел количества кэшированных листовых сертификатов. По умолчанию `1024`.

### max-sessions {#max-sessions}

```yaml
max-sessions: 0
```

Верхний предел параллельных расшифрованных сессий TLS. По умолчанию `0` (без ограничений).
