# Скрипты {#script}

Каждая строка `[Script]` объявляет JavaScript-скрипт. Скрипт может запускаться HTTP-запросом или ответом, правилом, DNS, системным событием, таймером или вручную.

```text
[Script]
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
pick = type=rule,script-path=pick.js
resolve = type=dns,script-path=resolve.js
```

Формат объявления — `имя = пары key=value через запятую`; `script-path` обязателен: при HTTP(S) URL удалённый скрипт скачивается и кешируется, иное значение должно быть ключом вложения в `attachments` этого модуля; если вложения нет, строка скрипта игнорируется.

## Типы скриптов {#types}

| `type` | Триггер | Обязательные параметры |
| --- | --- | --- |
| `http-request` | Перед пересылкой запроса | `pattern` |
| `http-response` | Перед возвратом ответа | `pattern` |
| `rule` | По ссылке из правила `SCRIPT` | нет |
| `dns` | По ссылке `script:<name>` из `[Host]` | нет |
| `event` | Системное событие | `event-name` |
| `cron` | Запуск по расписанию | `cronexp` |
| `generic` | Запуск вручную, из команды или панели | нет |

## Частые параметры {#parameters}

- `pattern`：регулярное выражение URL запроса для HTTP-скрипта. На каждый запрос выполняется не более одного совпавшего скрипта запроса и одного скрипта ответа.
- `requires-body=true`：буферизовать полное тело запроса или ответа, разрешив скрипту читать и заменять тело.
- `max-size=<байты>`：ограничить размер тела для `requires-body`.
- `timeout=<секунды>`：максимальное время выполнения скрипта, по умолчанию 5 секунд.
- `argument=<текст>` / `argument-json=<JSON>`：передать скрипту `$argument`.
- `binary-body-mode=true`：передавать `body` в двоичном виде; `full-header-mode=true`：передавать `headers` массивом записей.
- `enable=false` / `enabled=false`：не запускать эту строку.

HTTP-скрипты тела буферизуют тело целиком; включайте `requires-body` только при действительной необходимости в теле. `event` для `event-name` принимает только `network-changed`, `engine-started` и `profile-reloaded`, `notification` отклоняется. `script-update-interval`, `engine` и `debug` не читаются и на поведение не влияют.
